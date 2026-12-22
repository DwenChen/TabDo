const fs = require('node:fs/promises')
const syncFs = require('node:fs')
const path = require('node:path')
const zlib = require('node:zlib')
const { randomUUID } = require('node:crypto')
const { spawn } = require('node:child_process')
const { createInterface } = require('node:readline')
const { pathToFileURL, fileURLToPath } = require('node:url')

const MAX_TEXT_PREVIEW_BYTES = 128 * 1024
const MAX_PDF_PREVIEW_BYTES = 50 * 1024 * 1024
const MAX_DOC_ZIP_ENTRY_BYTES = 4 * 1024 * 1024
const MAX_DOC_COMPRESSED_BYTES = 8 * 1024 * 1024
const MAX_TABLE_ROWS = 80
const MAX_TABLE_COLS = 20

/**
 * 裁剪文本字节缓冲区末尾可能被截断的 UTF-8 多字节序列，并按 BOM/UTF-8/GB18030 解码。
 * @param {Buffer} raw 原始读取的字节缓冲。
 * @param {boolean} truncated 是否只读取了文件前部。
 * @returns {string} 解码后的文本内容。
 */
function decodeTextBounded(raw, truncated) {
  if (!raw.length) return ''
  if (raw.length >= 2 && raw[0] === 0xff && raw[1] === 0xfe) {
    const end = truncated && raw.length % 2 === 1 ? raw.length - 1 : raw.length
    return new TextDecoder('utf-16le').decode(raw.subarray(2, end))
  }
  if (raw.length >= 2 && raw[0] === 0xfe && raw[1] === 0xff) {
    const end = truncated && raw.length % 2 === 1 ? raw.length - 1 : raw.length
    return new TextDecoder('utf-16be').decode(raw.subarray(2, end))
  }
  let slice = raw
  if (raw.length >= 3 && raw[0] === 0xef && raw[1] === 0xbb && raw[2] === 0xbf) {
    slice = raw.subarray(3)
  }
  // 截断读取时丢弃末尾半个 UTF-8 字符，避免误触发 GB18030 回退或末尾乱码。
  if (truncated && slice.length > 0) {
    let i = slice.length - 1
    let cont = 0
    while (i >= 0 && cont < 4 && (slice[i] & 0xc0) === 0x80) {
      i--
      cont++
    }
    if (i >= 0 && cont < 4) {
      const lead = slice[i]
      const expected =
        (lead & 0xe0) === 0xc0 ? 2 : (lead & 0xf0) === 0xe0 ? 3 : (lead & 0xf8) === 0xf0 ? 4 : 1
      if (slice.length - i < expected) slice = slice.subarray(0, i)
    }
  }
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(slice)
  } catch {
    try {
      return new TextDecoder('gb18030').decode(slice)
    } catch {
      return slice.toString('utf8')
    }
  }
}

/**
 * 解码常见 XML 实体与数字字符引用。
 * @param {string} text 原始 XML 文本片段。
 * @returns {string} 解码后的纯文本。
 */
function decodeXmlEntities(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (match, entity) => {
    const lower = entity.toLowerCase()
    if (lower === 'amp') return '&'
    if (lower === 'lt') return '<'
    if (lower === 'gt') return '>'
    if (lower === 'quot') return '"'
    if (lower === 'apos') return "'"
    const code = lower.startsWith('#x')
      ? Number.parseInt(lower.slice(2), 16)
      : Number.parseInt(lower.slice(1), 10)
    if (Number.isFinite(code) && code >= 0 && code <= 0x10ffff) {
      try {
        return String.fromCodePoint(code)
      } catch {
        return match
      }
    }
    return match
  })
}

/**
 * 仅解析 ZIP 中央目录并有界解压命中的目标条目，避免整包读入或解包大文件。
 * @param {string} filePath OOXML/ODF 等 ZIP 容器绝对路径。
 * @param {number} fileSize 文件总字节数。
 * @param {Function} matcher 判定条目路径是否需要读取的函数。
 * @param {number} [maxEntries] 最多读取的匹配条目数。
 * @returns {Promise<{entries: Array<{name: string, text: string}>, tooLarge: boolean}>} 命中条目的 UTF-8 文本及是否超限。
 */
async function readZipEntriesBounded(filePath, fileSize, matcher, maxEntries = 12) {
  const handle = await fs.open(filePath, 'r')
  try {
    // ZIP 注释上限为 65535 字节，只需读取尾部最多 65557 字节定位中央目录。
    const tailSize = Math.min(65557, fileSize)
    if (tailSize < 22) return { entries: [], tooLarge: false }
    const tail = Buffer.alloc(tailSize)
    await handle.read(tail, 0, tailSize, fileSize - tailSize)
    let eocdOffset = -1
    for (let i = tailSize - 22; i >= 0; i--) {
      if (tail.readUInt32LE(i) === 0x06054b50) {
        eocdOffset = i
        break
      }
    }
    if (eocdOffset < 0) return { entries: [], tooLarge: false }
    const totalEntries = tail.readUInt16LE(eocdOffset + 10)
    const cdSize = tail.readUInt32LE(eocdOffset + 12)
    const cdOffset = tail.readUInt32LE(eocdOffset + 16)
    if (
      totalEntries === 0xffff ||
      cdOffset === 0xffffffff ||
      cdSize > 2 * 1024 * 1024 ||
      cdOffset + cdSize > fileSize
    ) {
      return { entries: [], tooLarge: cdSize > 2 * 1024 * 1024 }
    }
    const cdBuffer = Buffer.alloc(cdSize)
    await handle.read(cdBuffer, 0, cdSize, cdOffset)
    const targets = []
    let pos = 0
    while (pos + 46 <= cdBuffer.length && targets.length < 200) {
      if (cdBuffer.readUInt32LE(pos) !== 0x02014b50) break
      const method = cdBuffer.readUInt16LE(pos + 10)
      const compSize = cdBuffer.readUInt32LE(pos + 20)
      const nameLen = cdBuffer.readUInt16LE(pos + 28)
      const extraLen = cdBuffer.readUInt16LE(pos + 30)
      const commentLen = cdBuffer.readUInt16LE(pos + 32)
      const localHeaderOffset = cdBuffer.readUInt32LE(pos + 42)
      const name = cdBuffer.subarray(pos + 46, pos + 46 + nameLen).toString('utf8')
      pos += 46 + nameLen + extraLen + commentLen
      if (matcher(name) && (method === 0 || method === 8)) {
        targets.push({ name, method, compSize, localHeaderOffset })
      }
    }
    targets.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
    const entries = []
    let tooLarge = false
    for (const target of targets.slice(0, maxEntries)) {
      if (target.compSize > MAX_DOC_COMPRESSED_BYTES) {
        tooLarge = true
        continue
      }
      if (target.localHeaderOffset + 30 > fileSize) continue
      const header = Buffer.alloc(30)
      await handle.read(header, 0, 30, target.localHeaderOffset)
      if (header.readUInt32LE(0) !== 0x04034b50) continue
      const localNameLen = header.readUInt16LE(26)
      const localExtraLen = header.readUInt16LE(28)
      const dataOffset = target.localHeaderOffset + 30 + localNameLen + localExtraLen
      if (dataOffset + target.compSize > fileSize) continue
      const raw = Buffer.alloc(target.compSize)
      await handle.read(raw, 0, target.compSize, dataOffset)
      try {
        const inflated =
          target.method === 0
            ? raw
            : zlib.inflateRawSync(raw, { maxOutputLength: MAX_DOC_ZIP_ENTRY_BYTES })
        entries.push({ name: target.name, text: inflated.toString('utf8') })
      } catch {
        tooLarge = true
      }
    }
    return { entries, tooLarge }
  } finally {
    await handle.close()
  }
}

/**
 * 将提取出的原始 XML 正文转换为保留段落与表格结构的纯文本。
 * @param {string} xml Word/ODT/PPTX 正文 XML。
 * @param {'docx'|'odt'|'pptx'} kind 文档格式类型。
 * @returns {string} 规范化后的纯文本。
 */
function xmlToPlainText(xml, kind) {
  let formatted = xml
  if (kind === 'docx') {
    formatted = formatted
      .replace(/<\/w:p>/gi, '\n')
      .replace(/<w:(?:br|cr)\b[^>]*\/?>/gi, '\n')
      .replace(/<w:tab\b[^>]*\/?>/gi, '\t')
      .replace(/<\/w:tc>/gi, '\t')
      .replace(/<\/w:tr>/gi, '\n')
  } else if (kind === 'odt') {
    formatted = formatted
      .replace(/<\/text:(?:p|h)>/gi, '\n')
      .replace(/<text:line-break\b[^>]*\/?>/gi, '\n')
      .replace(/<text:tab\b[^>]*\/?>/gi, '\t')
  } else {
    formatted = formatted.replace(/<\/a:p>/gi, '\n').replace(/<a:br\b[^>]*\/?>/gi, '\n')
  }
  return decodeXmlEntities(formatted.replace(/<[^>]+>/g, ''))
    .replace(/\r/g, '')
    .replace(/\t+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/**
 * 解析 XLSX 共享字符串与首个工作表前部单元格为轻量二维数组。
 * @param {string} sharedXml `xl/sharedStrings.xml` 内容。
 * @param {string} sheetXml `xl/worksheets/sheet1.xml` 内容。
 * @returns {{rows: string[][], truncated: boolean}} 截断后的表格数据。
 */
function parseXlsxPreview(sharedXml, sheetXml) {
  const shared = []
  if (sharedXml) {
    const siRegex = /<si\b[^>]*>([\s\S]*?)<\/si>/gi
    let match
    while ((match = siRegex.exec(sharedXml)) && shared.length < 4000) {
      shared.push(decodeXmlEntities(match[1].replace(/<[^>]+>/g, '')))
    }
  }
  const rows = []
  let truncated = false
  const rowRegex = /<row\b[^>]*>([\s\S]*?)<\/row>/gi
  let rowMatch
  while ((rowMatch = rowRegex.exec(sheetXml))) {
    if (rows.length >= MAX_TABLE_ROWS) {
      truncated = true
      break
    }
    const cells = []
    const cellRegex = /<c\b([^>]*)(?:\/>|>([\s\S]*?)<\/c>)/gi
    let cellMatch
    while ((cellMatch = cellRegex.exec(rowMatch[1]))) {
      const attrs = cellMatch[1]
      const body = cellMatch[2] || ''
      const refMatch = attrs.match(/\br="([A-Z]+)\d+"/i)
      let colIndex = cells.length
      if (refMatch) {
        colIndex = 0
        for (const ch of refMatch[1].toUpperCase()) {
          colIndex = colIndex * 26 + (ch.charCodeAt(0) - 64)
        }
        colIndex -= 1
      }
      if (colIndex >= MAX_TABLE_COLS) {
        truncated = true
        continue
      }
      while (cells.length < colIndex) cells.push('')
      const typeMatch = attrs.match(/\bt="([^"]+)"/i)
      const cellType = typeMatch ? typeMatch[1] : ''
      let value = ''
      if (cellType === 'inlineStr') {
        value = decodeXmlEntities(body.replace(/<[^>]+>/g, ''))
      } else {
        const vMatch = body.match(/<v\b[^>]*>([\s\S]*?)<\/v>/i)
        const rawValue = vMatch ? decodeXmlEntities(vMatch[1]) : ''
        if (cellType === 's') {
          const idx = Number.parseInt(rawValue, 10)
          value = Number.isFinite(idx) && shared[idx] !== undefined ? shared[idx] : ''
        } else if (cellType === 'b') {
          value = rawValue === '1' ? 'TRUE' : 'FALSE'
        } else {
          value = rawValue
        }
      }
      cells[colIndex] = value
    }
    if (cells.some((entry) => entry !== '')) rows.push(cells)
  }
  return { rows, truncated }
}

/**
 * 将有限长度的 CSV/TSV 文本解析为预览二维数组（支持双引号转义）。
 * @param {string} text 已解码的 CSV/TSV 文本。
 * @param {string} delimiter 分隔符。
 * @returns {{rows: string[][], truncated: boolean}} 截断后的表格行。
 */
function parseDelimitedPreview(text, delimiter) {
  const rows = []
  let row = []
  let field = ''
  let inQuotes = false
  let truncated = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i++
        } else inQuotes = false
      } else field += ch
      continue
    }
    if (ch === '"') {
      inQuotes = true
    } else if (ch === delimiter) {
      if (row.length < MAX_TABLE_COLS) row.push(field)
      else truncated = true
      field = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++
      if (row.length < MAX_TABLE_COLS) row.push(field)
      field = ''
      if (row.some((cell) => cell !== '')) rows.push(row)
      row = []
      if (rows.length >= MAX_TABLE_ROWS) {
        truncated = true
        break
      }
    } else {
      field += ch
    }
  }
  if (!truncated && (field !== '' || row.length > 0)) {
    if (row.length < MAX_TABLE_COLS) row.push(field)
    if (row.some((cell) => cell !== '')) rows.push(row)
  }
  return { rows, truncated }
}

/**
 * 轻量提取 RTF 可读纯文本，跳过字体/颜色/图片等元数据分组。
 * @param {string} rtf 原始 RTF 文本。
 * @returns {string} 提取后的纯文本。
 */
function extractRtfText(rtf) {
  const skipWords = new Set([
    'fonttbl',
    'colortbl',
    'stylesheet',
    'info',
    'pict',
    'object',
    'themedata',
    'colorschememapping',
    'datastore',
    'xmlnstbl',
    'generator',
    'header',
    'footer'
  ])
  const stack = []
  let skipDepth = -1
  let ucSkip = 1
  const out = []
  let i = 0
  while (i < rtf.length) {
    const ch = rtf[i]
    if (ch === '{') {
      stack.push(ucSkip)
      i++
      continue
    }
    if (ch === '}') {
      if (skipDepth === stack.length) skipDepth = -1
      ucSkip = stack.pop() ?? 1
      i++
      continue
    }
    if (ch === '\\') {
      const next = rtf[i + 1]
      if (next === '\\' || next === '{' || next === '}') {
        if (skipDepth < 0) out.push(next)
        i += 2
        continue
      }
      if (next === "'") {
        const hex = rtf.slice(i + 2, i + 4)
        if (/^[0-9a-f]{2}$/i.test(hex) && skipDepth < 0) {
          out.push(String.fromCharCode(Number.parseInt(hex, 16)))
        }
        i += 4
        continue
      }
      if (next === '*') {
        if (skipDepth < 0) skipDepth = stack.length
        i += 2
        continue
      }
      const match = rtf.slice(i + 1).match(/^([a-z]+)(-?\d+)? ?/i)
      if (!match) {
        i += 2
        continue
      }
      const word = match[1].toLowerCase()
      const param = match[2] !== undefined ? Number.parseInt(match[2], 10) : undefined
      i += 1 + match[0].length
      if (skipWords.has(word) && skipDepth < 0) {
        skipDepth = stack.length
        continue
      }
      if (word === 'uc' && param !== undefined) {
        ucSkip = Math.max(0, param)
      } else if (word === 'u' && param !== undefined) {
        if (skipDepth < 0) {
          const code = param < 0 ? param + 65536 : param
          out.push(String.fromCharCode(code))
        }
        i += ucSkip
      } else if (skipDepth < 0) {
        if (word === 'par' || word === 'line' || word === 'row') out.push('\n')
        else if (word === 'tab' || word === 'cell') out.push('\t')
      }
      continue
    }
    if (skipDepth < 0 && ch !== '\r' && ch !== '\n') out.push(ch)
    i++
  }
  return out
    .join('')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/**
 * 从旧版 OLE2 .doc 二进制前部提取连续可读的 UTF-16LE 正文摘要。
 * @param {Buffer} buffer 文档前部字节。
 * @returns {string} 提取出的可读文本摘要，无法识别时返回空串。
 */
function extractLegacyDocSnippet(buffer) {
  const noise =
    /^(?:Root Entry|WordDocument|SummaryInformation|DocumentSummaryInformation|CompObj|Data|1Table|0Table|Normal\.dotm?|Microsoft Word|MSWordDoc|Times New Roman|Calibri|Arial|SimSun)$/i
  const chunks = []
  let current = []
  for (let i = 0; i + 1 < buffer.length; i += 2) {
    const code = buffer.readUInt16LE(i)
    const printable =
      code === 0x000d ||
      code === 0x000a ||
      code === 0x0009 ||
      (code >= 0x0020 && code <= 0x007e) ||
      (code >= 0x3000 && code <= 0x303f) ||
      (code >= 0x4e00 && code <= 0x9fff) ||
      (code >= 0xff00 && code <= 0xffef)
    if (printable) {
      current.push(code === 0x000d ? '\n' : String.fromCharCode(code))
    } else {
      if (current.length >= 6) {
        const text = current
          .join('')
          .replace(/\n{3,}/g, '\n\n')
          .trim()
        if (text.length >= 6 && !noise.test(text) && /[\u4e00-\u9fffA-Za-z]{2,}/.test(text)) {
          chunks.push(text)
        }
      }
      current = []
      if (chunks.join('\n').length >= 16 * 1024) break
    }
  }
  return chunks
    .join('\n\n')
    .slice(0, 16 * 1024)
    .trim()
}

/**
 * 读取有界文件预览：支持 PDF、Word(.docx/.doc)、PPTX、XLSX、ODT、RTF、CSV/TSV 及常见文本代码。
 * @param {string} file 用户选择的搜索结果。
 * @returns {Promise<object>} 文件预览与元数据。
 * @throws {Error} 路径已失效或无法读取时抛出。
 */
async function previewFile(file) {
  const stat = await fs.stat(file)
  const base = { name: path.basename(file), path: file, size: stat.size, modified: stat.mtimeMs }
  if (stat.isDirectory()) {
    const entries = await fs.readdir(file, { withFileTypes: true })
    return {
      ...base,
      type: 'folder',
      entries: entries.slice(0, 200).map((entry) => ({
        name: entry.name,
        path: path.join(file, entry.name),
        isDirectory: entry.isDirectory()
      })),
      truncated: entries.length > 200
    }
  }
  const ext = path.extname(file).toLowerCase()
  if (/\.(png|jpe?g|gif|bmp|webp|ico|avif)$/i.test(ext) && stat.size < 10 * 1024 * 1024)
    return { ...base, type: 'image', content: readImage(file) }
  if (/\.(mp3|wav|flac|ogg|aac|m4a)$/i.test(ext))
    return { ...base, type: 'audio', content: pathToFileURL(file).href }
  if (/\.(mp4|webm|ogg|mov)$/i.test(ext))
    return { ...base, type: 'video', content: pathToFileURL(file).href }
  if (ext === '.pdf') {
    if (stat.size > MAX_PDF_PREVIEW_BYTES) {
      return {
        ...base,
        type: 'file',
        docKind: 'PDF',
        notice: 'PDF 文件超过 50MB，请使用系统默认程序打开。'
      }
    }
    return {
      ...base,
      type: 'pdf',
      docKind: 'PDF',
      content: `${pathToFileURL(file).href}#toolbar=0&navpanes=0&view=FitH`
    }
  }
  if (ext === '.docx' || ext === '.odt') {
    const targetName = ext === '.docx' ? 'word/document.xml' : 'content.xml'
    const kind = ext === '.docx' ? 'docx' : 'odt'
    const { entries, tooLarge } = await readZipEntriesBounded(
      file,
      stat.size,
      (name) => name === targetName,
      1
    )
    if (!entries.length) {
      return {
        ...base,
        type: 'file',
        docKind: ext === '.docx' ? 'Word' : 'ODT',
        notice: tooLarge ? '文档正文过大，请使用默认程序打开预览。' : '无法提取文档正文。'
      }
    }
    const text = xmlToPlainText(entries[0].text, kind)
    const truncated = tooLarge || text.length > MAX_TEXT_PREVIEW_BYTES
    return {
      ...base,
      type: 'document',
      docKind: ext === '.docx' ? 'Word' : 'ODT',
      content: text.slice(0, MAX_TEXT_PREVIEW_BYTES),
      truncated
    }
  }
  if (ext === '.pptx') {
    const { entries, tooLarge } = await readZipEntriesBounded(
      file,
      stat.size,
      (name) => /^ppt\/slides\/slide\d+\.xml$/i.test(name),
      12
    )
    if (!entries.length) {
      return {
        ...base,
        type: 'file',
        docKind: 'PowerPoint',
        notice: tooLarge ? '演示文稿内容过大，请使用默认程序打开。' : '无法提取幻灯片文本。'
      }
    }
    const sections = entries
      .map((entry, idx) => {
        const slideText = xmlToPlainText(entry.text, 'pptx')
        return slideText ? `第 ${idx + 1} 页\n${slideText}` : ''
      })
      .filter(Boolean)
    const content = sections.join('\n\n')
    return {
      ...base,
      type: 'document',
      docKind: 'PowerPoint',
      content: content.slice(0, MAX_TEXT_PREVIEW_BYTES),
      truncated: tooLarge || entries.length >= 12 || content.length > MAX_TEXT_PREVIEW_BYTES
    }
  }
  if (ext === '.xlsx') {
    const { entries, tooLarge } = await readZipEntriesBounded(
      file,
      stat.size,
      (name) => name === 'xl/sharedStrings.xml' || name === 'xl/worksheets/sheet1.xml',
      2
    )
    const shared = entries.find((entry) => entry.name === 'xl/sharedStrings.xml')?.text || ''
    const sheet = entries.find((entry) => entry.name === 'xl/worksheets/sheet1.xml')?.text || ''
    if (!sheet) {
      return {
        ...base,
        type: 'file',
        docKind: 'Excel',
        notice: tooLarge ? '工作表过大，请使用默认程序打开。' : '无法提取表格内容。'
      }
    }
    const { rows, truncated } = parseXlsxPreview(shared, sheet)
    return {
      ...base,
      type: 'table',
      docKind: 'Excel',
      rows,
      truncated: tooLarge || truncated
    }
  }
  if (ext === '.rtf') {
    const handle = await fs.open(file, 'r')
    try {
      const buffer = Buffer.alloc(Math.min(256 * 1024, stat.size))
      const { bytesRead } = await handle.read(buffer, 0, buffer.length, 0)
      const content = extractRtfText(
        decodeTextBounded(buffer.subarray(0, bytesRead), stat.size > bytesRead)
      )
      return {
        ...base,
        type: 'document',
        docKind: 'RTF',
        content: content.slice(0, MAX_TEXT_PREVIEW_BYTES),
        truncated: stat.size > bytesRead || content.length > MAX_TEXT_PREVIEW_BYTES
      }
    } finally {
      await handle.close()
    }
  }
  if (ext === '.doc') {
    const handle = await fs.open(file, 'r')
    try {
      const buffer = Buffer.alloc(Math.min(512 * 1024, stat.size))
      const { bytesRead } = await handle.read(buffer, 0, buffer.length, 0)
      const head = buffer.subarray(0, bytesRead)
      // 部分软件会把 DOCX/RTF 伪装为 .doc 扩展名，按真实文件头自动识别。
      if (
        head.length >= 4 &&
        head[0] === 0x50 &&
        head[1] === 0x4b &&
        head[2] === 0x03 &&
        head[3] === 0x04
      ) {
        const { entries } = await readZipEntriesBounded(
          file,
          stat.size,
          (n) => n === 'word/document.xml',
          1
        )
        if (entries.length) {
          const text = xmlToPlainText(entries[0].text, 'docx')
          return {
            ...base,
            type: 'document',
            docKind: 'Word',
            content: text.slice(0, MAX_TEXT_PREVIEW_BYTES),
            truncated: text.length > MAX_TEXT_PREVIEW_BYTES
          }
        }
      }
      if (head.subarray(0, 6).toString('ascii').startsWith('{\\rtf')) {
        const text = extractRtfText(decodeTextBounded(head, stat.size > bytesRead))
        return {
          ...base,
          type: 'document',
          docKind: 'RTF',
          content: text.slice(0, MAX_TEXT_PREVIEW_BYTES),
          truncated: stat.size > bytesRead || text.length > MAX_TEXT_PREVIEW_BYTES
        }
      }
      const snippet = extractLegacyDocSnippet(head)
      if (!snippet) {
        return {
          ...base,
          type: 'file',
          docKind: 'Word (旧版)',
          notice: '旧版二进制 .doc 无法快速提取正文，请使用默认应用打开。'
        }
      }
      return {
        ...base,
        type: 'document',
        docKind: 'Word (旧版)',
        content: snippet,
        truncated: stat.size > bytesRead,
        notice: '旧版 .doc 仅提取可读文字摘要，打开默认应用可查看完整排版。'
      }
    } finally {
      await handle.close()
    }
  }
  if (ext === '.csv' || ext === '.tsv') {
    const handle = await fs.open(file, 'r')
    try {
      const buffer = Buffer.alloc(Math.min(MAX_TEXT_PREVIEW_BYTES, stat.size))
      const { bytesRead } = await handle.read(buffer, 0, buffer.length, 0)
      const isTruncated = stat.size > bytesRead
      const decoded = decodeTextBounded(buffer.subarray(0, bytesRead), isTruncated)
      const { rows, truncated } = parseDelimitedPreview(decoded, ext === '.tsv' ? '\t' : ',')
      return {
        ...base,
        type: 'table',
        docKind: ext === '.tsv' ? 'TSV' : 'CSV',
        rows,
        truncated: isTruncated || truncated
      }
    } finally {
      await handle.close()
    }
  }
  if (
    /\.(txt|md|markdown|json|jsonc|log|xml|ya?ml|[cm]?[jt]s|tsx|jsx|vue|html?|css|scss|less|py|java|go|rs|c|cpp|cc|h|hpp|cs|sh|bat|cmd|ps1|ini|cfg|conf|toml|sql|env|gitignore|v|sv)$/i.test(
      ext
    )
  ) {
    const handle = await fs.open(file, 'r')
    try {
      const buffer = Buffer.alloc(Math.min(MAX_TEXT_PREVIEW_BYTES, stat.size))
      const { bytesRead } = await handle.read(buffer, 0, buffer.length, 0)
      const isTruncated = stat.size > bytesRead
      return {
        ...base,
        type: 'text',
        docKind: ext === '.md' || ext === '.markdown' ? 'Markdown' : undefined,
        content: decodeTextBounded(buffer.subarray(0, bytesRead), isTruncated),
        truncated: isTruncated
      }
    } finally {
      await handle.close()
    }
  }
  return { ...base, type: 'file' }
}

/**
 * 读取受支持的图片文件，限制输入大小并拒绝目录。
 * @param {string} file 用户明确选择的本地文件。
 * @returns {string} 图片 data URI。
 * @throws {Error} 格式无效、过大或无法读取时抛出。
 */
function readImage(file) {
  if (file.startsWith('file:')) file = fileURLToPath(file)
  const ext = path.extname(file).slice(1).toLowerCase()
  if (!['png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp', 'ico', 'avif', 'tif', 'tiff'].includes(ext))
    throw new Error('不支持的图片格式')
  const stat = syncFs.statSync(file)
  if (!stat.isFile() || stat.size > 50 * 1024 * 1024) throw new Error('请选择小于 50MB 的图片文件')
  const mime = { jpg: 'jpeg', tif: 'tiff', ico: 'x-icon' }[ext] || ext
  return `data:image/${mime};base64,${syncFs.readFileSync(file).toString('base64')}`
}

/**
 * 为路径生成平台一致的身份，Windows 忽略大小写。
 * @param {string} file 文件路径。
 * @returns {string} 绝对路径身份。
 */
function identity(file) {
  const result = path.resolve(file)
  return process.platform === 'win32' ? result.toLowerCase() : result
}

/**
 * 读取文件的预览元数据，供执行前重新检查。
 * @param {string[]} paths 用户选中的绝对路径。
 * @returns {Promise<object[]>} 文件与目录条目。
 * @throws {Error} 路径无效或文件不可读时抛出。
 */
async function inspectFiles(paths) {
  if (!Array.isArray(paths) || paths.length > 2000) throw new Error('单次最多处理 2000 项')
  const entries = []
  const seen = new Set()
  for (const file of paths) {
    if (typeof file !== 'string' || !path.isAbsolute(file)) throw new Error('请选择本地绝对路径')
    const key = identity(file)
    if (seen.has(key)) continue
    seen.add(key)
    const stat = await fs.lstat(file)
    if (stat.isSymbolicLink()) throw new Error('暂不处理符号链接，请选择原始文件')
    entries.push({
      path: file,
      name: path.basename(file),
      isDirectory: stat.isDirectory(),
      size: stat.size,
      mtimeMs: stat.mtimeMs,
      birthtimeMs: stat.birthtimeMs,
      ino: stat.ino,
      dev: stat.dev
    })
  }
  return entries
}

/**
 * 只读检查预览计划的文件身份、名称、目标冲突与父子混合，返回逐行提示。
 * @param {object[]} entries 当前预览计划。
 * @param {AbortSignal} [signal] 前台会话退出信号。
 * @returns {Promise<Object<string, string>>} 按源路径索引的错误提示。
 * @throws {Error} 计划规模或原始路径无效时抛出错误。
 */
async function reviewRenames(entries, signal) {
  if (!Array.isArray(entries) || entries.length > 2000) throw new Error('最多预览 2000 项')
  const issues = {},
    sources = new Set(),
    targets = new Map()
  // 完整源集合允许批次内部交换和大小写改名。
  for (const entry of entries) {
    if (typeof entry.path !== 'string' || !path.isAbsolute(entry.path))
      throw new Error('原始路径无效')
    sources.add(identity(entry.path))
    const name = entry.newName
    if (
      typeof name !== 'string' ||
      !name ||
      name.length > 255 ||
      /[<>:"/\\|?*]/.test(name) ||
      [...name].some((character) => character.charCodeAt(0) < 32) ||
      /[. ]$/.test(name) ||
      /^\.{1,2}$/.test(name) ||
      /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(name)
    ) {
      issues[entry.path] = '文件名无效'
      continue
    }
    const target = identity(path.join(path.dirname(entry.path), name))
    const previous = targets.get(target)
    if (previous) issues[entry.path] = issues[previous] = '目标名称重复'
    else targets.set(target, entry.path)
  }
  let index = 0
  /**
   * 有界并发读取元数据，退出后不再分配新的文件检查。
   * @returns {Promise<void>} 当前队列结束后的 Promise。
   */
  async function inspectNext() {
    while (index < entries.length && !signal?.aborted) {
      const entry = entries[index++]
      if (issues[entry.path]) continue
      const source = identity(entry.path)
      if (
        [...sources].some(
          (other) =>
            other !== source &&
            (other.startsWith(source + path.sep) || source.startsWith(other + path.sep))
        )
      ) {
        issues[entry.path] = '请分批重命名父目录与其中的子项'
        continue
      }
      try {
        const stat = await fs.lstat(entry.path)
        if (
          stat.isSymbolicLink() ||
          stat.ino !== entry.ino ||
          stat.dev !== entry.dev ||
          stat.size !== entry.size ||
          stat.mtimeMs !== entry.mtimeMs
        ) {
          issues[entry.path] = '文件已变化，请刷新预览'
          continue
        }
        const target = path.join(path.dirname(entry.path), entry.newName)
        if (!sources.has(identity(target))) {
          try {
            await fs.lstat(target)
            issues[entry.path] = '目标已存在'
          } catch (error) {
            if (error.code !== 'ENOENT') issues[entry.path] = '无法访问目标路径'
          }
        }
      } catch {
        issues[entry.path] = '原文件不存在或无法访问'
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(8, entries.length) }, inspectNext))
  return issues
}

/**
 * 验证 Windows 文件名约束及同批目标冲突，拒绝覆盖和父子混合改名。
 * @param {object[]} entries 已展示预览的文件计划。
 * @returns {Promise<object[]>} 仅含有变化的已检查计划。
 * @throws {Error} 文件变化、路径冲突或名称无效时抛出。
 */
async function validateRenames(entries) {
  const sources = new Set(),
    destinations = new Set(),
    changed = []
  if (!Array.isArray(entries) || !entries.length || entries.length > 2000)
    throw new Error('请选择 1–2000 项')
  for (const entry of entries) {
    if (typeof entry.path !== 'string' || !path.isAbsolute(entry.path))
      throw new Error('原始路径无效')
    if (sources.has(identity(entry.path))) throw new Error('原始文件重复')
    sources.add(identity(entry.path))
    const name = entry.newName
    if (
      typeof name !== 'string' ||
      !name ||
      name.length > 255 ||
      /[<>:"/\\|?*]/.test(name) ||
      [...name].some((character) => character.charCodeAt(0) < 32) ||
      /[. ]$/.test(name) ||
      /^\.{1,2}$/.test(name) ||
      /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(name)
    )
      throw new Error(`无效文件名：${name}`)
    const target = path.join(path.dirname(entry.path), name)
    const key = identity(target)
    if (destinations.has(key)) throw new Error(`目标名称重复：${name}`)
    destinations.add(key)
    const stat = await fs.lstat(entry.path)
    if (
      stat.isSymbolicLink() ||
      stat.ino !== entry.ino ||
      stat.dev !== entry.dev ||
      stat.size !== entry.size ||
      stat.mtimeMs !== entry.mtimeMs
    )
      throw new Error(`文件已变化，请刷新预览：${entry.name}`)
    if (target !== entry.path)
      changed.push({
        ...entry,
        target,
        temporary: path.join(path.dirname(entry.path), `.tabdo-rename-${randomUUID()}`),
        location: entry.path
      })
  }
  for (const entry of changed) {
    const source = identity(entry.path)
    if (
      [...sources].some(
        (other) =>
          other !== source &&
          (other.startsWith(source + path.sep) || source.startsWith(other + path.sep))
      )
    )
      throw new Error('请分批重命名父目录与其中的子项')
    if (!sources.has(identity(entry.target)) && syncFs.existsSync(entry.target))
      throw new Error(`目标已存在：${entry.newName}`)
  }
  return changed
}

/**
 * 通过同目录临时名完成交换与大小写改名，失败时按两阶段回滚。
 * @param {object[]} entries 用户确认过的完整预览计划。
 * @param {string} journalDirectory 本工具的持久化恢复记录目录。
 * @param {AbortSignal} signal 必要任务的取消信号。
 * @returns {Promise<object[]>} 改名后的路径与旧路径。
 * @throws {Error} 预检失败、改名失败或回滚需人工恢复时抛出。
 */
async function renameBatch(entries, journalDirectory, signal) {
  const plan = await validateRenames(entries)
  if (!plan.length) return []
  await fs.mkdir(journalDirectory, { recursive: true })
  const journal = path.join(journalDirectory, `rename-${randomUUID()}.json`)
  // 预先记录全部源、临时和目标路径，即使进程意外退出也有恢复依据。
  await fs.writeFile(journal, JSON.stringify(plan, null, 2), { flag: 'wx' })
  try {
    for (const entry of plan) {
      if (signal?.aborted) throw new Error('重命名已取消')
      await fs.rename(entry.path, entry.temporary)
      entry.location = entry.temporary
    }
    for (const entry of plan) {
      if (signal?.aborted) throw new Error('重命名已取消')
      if (syncFs.existsSync(entry.target)) throw new Error(`目标被其他程序占用：${entry.newName}`)
      await fs.rename(entry.temporary, entry.target)
      entry.location = entry.target
    }
    await fs.unlink(journal)
    return plan.map((entry) => ({ path: entry.target, previousPath: entry.path }))
  } catch (failure) {
    try {
      // 先把已经发布的目标收回临时名，再恢复所有原始名，避免交换改名互相覆盖。
      for (const entry of plan)
        if (entry.location === entry.target) {
          await fs.rename(entry.target, entry.temporary)
          entry.location = entry.temporary
        }
      for (const entry of plan)
        if (entry.location === entry.temporary) {
          if (syncFs.existsSync(entry.path)) throw new Error(`原路径已被占用：${entry.path}`)
          await fs.rename(entry.temporary, entry.path)
          entry.location = entry.path
        }
      await fs.unlink(journal)
    } catch (rollback) {
      throw new Error(`${failure.message}；回滚未完成：${rollback.message}。恢复记录：${journal}`)
    }
    throw failure
  }
}

/**
 * 在目标父目录中生成不冲突的名称，形如 base (1).ext。
 * @param {string} directory 目标父目录的绝对路径。
 * @param {string} name 原始名称。
 * @returns {string} 尚未被占用的目标绝对路径。
 */
function uniqueBreakTarget(directory, name) {
  const ext = path.extname(name)
  const base = name.slice(0, name.length - ext.length)
  let candidate = path.join(directory, name),
    index = 1
  // 逐步递增后缀，直到父目录中不存在同名项。
  while (syncFs.existsSync(candidate)) {
    candidate = path.join(directory, `${base} (${index})${ext}`)
    index += 1
  }
  return candidate
}

/**
 * 统计待解散目录的规模与类型分布；单层只看直接子项，递归深入全部后代。
 * @param {string} dir 待解散的目录绝对路径。
 * @param {{recursive?: boolean}} [options] 是否递归统计。
 * @param {AbortSignal} [signal] 只读扫描的取消信号。
 * @returns {Promise<{files: object[], dirs: object[], totalFiles: number, totalDirs: number, totalSize: number, fileTypes: object[]}>} 文件、目录、大小与按扩展名的类型统计。
 * @throws {Error} 路径无效、非目录或扫描被取消时抛出。
 */
async function scanBreakTarget(dir, options = {}, signal) {
  const recursive = options.recursive === true
  if (typeof dir !== 'string' || !path.isAbsolute(dir)) throw new Error('请选择本地绝对路径')
  const source = path.resolve(dir)
  const stat = await fs.lstat(source)
  if (stat.isSymbolicLink()) throw new Error('暂不处理符号链接，请选择原始文件夹')
  if (!stat.isDirectory()) throw new Error('请选择一个文件夹')
  const files = [],
    dirs = [],
    types = new Map()
  let totalSize = 0
  /**
   * 读一层目录并按需递归；符号链接与非常规文件均跳过。
   * @param {string} current 当前遍历目录。
   * @param {string} prefix 相对源目录的路径前缀。
   * @returns {Promise<void>} 本层及后代扫描结束后的 Promise。
   */
  async function walk(current, prefix) {
    const entries = await fs.readdir(current, { withFileTypes: true })
    for (const entry of entries) {
      if (signal?.aborted) throw new Error('解散扫描已取消')
      if (entry.isSymbolicLink()) continue
      const full = path.join(current, entry.name)
      const relative = prefix ? path.join(prefix, entry.name) : entry.name
      if (entry.isDirectory()) {
        dirs.push({ path: full, name: entry.name, relative })
        if (recursive) await walk(full, relative)
      } else if (entry.isFile()) {
        const info = await fs.lstat(full)
        totalSize += info.size
        const ext = path.extname(entry.name).slice(1).toLowerCase() || ''
        types.set(ext, (types.get(ext) || 0) + 1)
        files.push({ path: full, name: entry.name, relative, size: info.size, ext })
      }
    }
  }
  await walk(source, '')
  // 类型徽标按数量降序、同数量按扩展名稳定排序。
  const fileTypes = [...types.entries()]
    .map(([ext, count]) => ({ ext, count }))
    .sort((a, b) => b.count - a.count || a.ext.localeCompare(b.ext))
  return { files, dirs, totalFiles: files.length, totalDirs: dirs.length, totalSize, fileTypes }
}

/**
 * 把目录内的内容移到父目录，并在目录清空后删除它；失败时回滚已完成的移动。
 * @param {string} dir 待解散的目录绝对路径。
 * @param {{recursive?: boolean, conflictStrategy?: 'rename'|'overwrite'|'skip'}} [options] 解散参数，冲突默认自动重命名。
 * @param {AbortSignal} [signal] 必要任务的取消信号。
 * @returns {Promise<{moved: object[], deletedDirs: string[], skipped: object[], errors: object[]}>} 移动、删除、跳过与遗留失败明细。
 * @throws {Error} 输入无效、移动或覆盖失败且回滚不完整、或任务被取消时抛出。
 */
async function breakDirectory(dir, options = {}, signal) {
  const recursive = options.recursive === true
  const strategy = ['rename', 'overwrite', 'skip'].includes(options.conflictStrategy)
    ? options.conflictStrategy
    : 'rename'
  if (typeof dir !== 'string' || !path.isAbsolute(dir)) throw new Error('请选择本地绝对路径')
  const source = path.resolve(dir)
  const parent = path.dirname(source)
  const stat = await fs.lstat(source)
  if (stat.isSymbolicLink()) throw new Error('暂不处理符号链接，请选择原始文件夹')
  if (!stat.isDirectory()) throw new Error('请选择一个文件夹')
  if (parent === source) throw new Error('无法解散磁盘根目录')
  // 源目录必须是父目录的严格子孙，避免把目录移回自身或越界到磁盘根。
  if (!identity(source).startsWith(identity(parent) + path.sep))
    throw new Error('目标父目录无效，无法解散此目录')
  if (signal?.aborted) throw new Error('解散操作已取消')
  const plan = [],
    dirsToDelete = []
  /**
   * 收集待移动项与待删除目录；递归模式只把文件移出，子目录随后删除。
   * @param {string} current 当前遍历目录。
   * @returns {Promise<void>} 收集结束后的 Promise。
   */
  async function collect(current) {
    const entries = await fs.readdir(current, { withFileTypes: true })
    for (const entry of entries) {
      if (signal?.aborted) throw new Error('解散操作已取消')
      if (entry.isSymbolicLink()) continue
      const full = path.join(current, entry.name)
      if (entry.isDirectory()) {
        if (recursive) {
          dirsToDelete.push(full)
          await collect(full)
        } else {
          plan.push({ from: full, name: entry.name, isDir: true })
        }
      } else if (entry.isFile()) {
        plan.push({ from: full, name: entry.name, isDir: false })
      }
    }
  }
  await collect(source)
  const moved = [],
    skipped = [],
    errors = [],
    deletedDirs = []
  try {
    for (const item of plan) {
      if (signal?.aborted) throw new Error('解散操作已取消')
      let target = path.join(parent, item.name)
      // 目标与源相同或落入源目录内部都属于越界，直接拒绝并触发回滚。
      if (identity(target) === identity(item.from)) throw new Error(`目标与源相同：${item.name}`)
      if (strategy === 'rename') {
        target = syncFs.existsSync(target) ? uniqueBreakTarget(parent, item.name) : target
      } else if (syncFs.existsSync(target)) {
        if (strategy === 'skip') {
          skipped.push({ from: item.from, name: item.name, isDir: item.isDir })
          continue
        }
        // 覆盖策略先删除同名目标，属于用户显式确认的破坏性操作。
        await fs.rm(target, { recursive: true, force: true })
      }
      await fs.rename(item.from, target)
      moved.push({ from: item.from, to: target, name: path.basename(target), isDir: item.isDir })
    }
    // 移动完成后删除残留目录：递归模式自内向外，单层模式只删源目录。
    if (recursive) dirsToDelete.sort((a, b) => b.length - a.length)
    for (const directory of recursive ? [...dirsToDelete, source] : [source]) {
      try {
        await fs.rmdir(directory)
        deletedDirs.push(directory)
      } catch (error) {
        errors.push({
          path: directory,
          message: error.code === 'ENOTEMPTY' ? '目录非空，未删除' : error.message
        })
      }
    }
  } catch (failure) {
    // 任何移动或覆盖失败都按逆序把已完成项移回原位，尽量恢复原始结构。
    const restoreErrors = []
    for (const item of [...moved].reverse()) {
      try {
        await fs.rename(item.to, item.from)
      } catch (error) {
        restoreErrors.push(`${item.from}（${error.message}）`)
      }
    }
    const note = strategy === 'overwrite' ? '；覆盖策略下已删除的同名项无法恢复' : ''
    if (restoreErrors.length)
      throw new Error(
        `${failure.message}；回滚未完成，需人工恢复：${restoreErrors.join('；')}${note}`
      )
    throw new Error(`${failure.message}${note}`)
  }
  return { moved, deletedDirs, skipped, errors }
}

/**
 * 按解散记录把已移动项移回原位，并重建被删除的空目录；原路径被占用时跳过并汇总。
 * @param {{moved?: object[], deletedDirs?: string[]}} record 解散结果记录。
 * @param {AbortSignal} [signal] 必要任务的取消信号。
 * @returns {Promise<{restored: object[], errors: object[]}>} 已恢复项与失败明细。
 * @throws {Error} 记录无效或任务被取消时抛出。
 */
async function undoBreak(record, signal) {
  if (!record || !Array.isArray(record.moved)) throw new Error('撤销记录无效')
  const restored = [],
    errors = []
  // 先自浅入深重建被删除的目录，保证文件回迁时的父路径存在。
  for (const directory of [...(record.deletedDirs || [])].sort((a, b) => a.length - b.length)) {
    if (signal?.aborted) throw new Error('撤销已取消')
    try {
      await fs.mkdir(directory, { recursive: true })
    } catch (error) {
      errors.push({ path: directory, message: error.message })
    }
  }
  // 再按记录的逆序把文件与子项移回原位，原位被占用时保留现状并记录。
  for (const item of [...record.moved].reverse()) {
    if (signal?.aborted) throw new Error('撤销已取消')
    try {
      if (!item?.from || !item?.to) throw new Error('记录项无效')
      await fs.lstat(item.to)
      if (syncFs.existsSync(item.from)) {
        errors.push({ path: item.from, message: '原路径已被占用，已跳过' })
        continue
      }
      await fs.mkdir(path.dirname(item.from), { recursive: true })
      await fs.rename(item.to, item.from)
      restored.push({ from: item.to, to: item.from, name: path.basename(item.from) })
    } catch (error) {
      errors.push({ path: item?.from || '', message: error.message })
    }
  }
  return { restored, errors }
}

/**
 * 为当前工具会话建立文件操作与 Everything 查询桥接。
 * @param {object} lifecycle 当前工具的资源作用域。
 * @returns {object} 有限的文件与本地搜索操作。
 */
function createFilesBridge(lifecycle) {
  let worker,
    lines,
    stderr = '',
    nextId = 0,
    stopped = false,
    closing = null
  const pending = new Map()
  /**
   * 释放本会话的查询进程和所有待处理回调，不停止用户 Everything。
   * @returns {Promise<void>} 子进程关闭后的 Promise。
   */
  async function dispose() {
    if (stopped) return
    stopped = true
    for (const item of pending.values()) {
      clearTimeout(item.timer)
      item.reject(new Error('搜索已取消'))
    }
    pending.clear()
    lines?.close()
    if (worker && worker.exitCode === null) {
      const child = worker
      const closed = new Promise((resolve) => child.once('close', resolve))
      child.stdin.end()
      child.kill()
      await closed
    }
    worker = undefined
    lines = undefined
    stderr = ''
  }
  /**
   * 子组件切换时关闭查询进程，后续重新进入可以创建新会话。
   * @returns {Promise<void>} 当前进程彻底退出后的 Promise。
   */
  function stopSearch() {
    if (closing) return closing
    closing = dispose().finally(() => {
      if (!lifecycle.signal.aborted) stopped = false
      closing = null
    })
    return closing
  }
  lifecycle.addCleanup(stopSearch)
  /**
   * 惰性启动查询桥接，命令数据通过 stdin JSON 传入，不拼接 shell。
   * @param {object} request 检测或搜索参数。
   * @returns {Promise<object>} 检测状态或搜索结果。
   */
  async function everything(request) {
    if (closing) await closing
    if (stopped || lifecycle.signal.aborted) return Promise.reject(new Error('工具已退出'))
    if (process.platform !== 'win32')
      return Promise.resolve({
        state: 'unsupported',
        message: 'Everything 本地搜索仅支持 Windows',
        items: []
      })
    if (!worker) {
      worker = spawn(
        'powershell.exe',
        [
          '-NoProfile',
          '-NonInteractive',
          '-ExecutionPolicy',
          'Bypass',
          '-File',
          path.join(__dirname, 'everything-bridge.ps1')
        ],
        { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] }
      )
      lines = createInterface({ input: worker.stdout })
      worker.stderr.on('data', (data) => {
        stderr = (stderr + data).slice(-3000)
      })
      lines.on('line', (line) => {
        try {
          const response = JSON.parse(line),
            item = pending.get(response.id)
          if (!item) return
          clearTimeout(item.timer)
          pending.delete(response.id)
          if (response.error) item.reject(new Error(response.error))
          else item.resolve(response)
        } catch {
          /* 忽略 PowerShell 的非协议输出，超时会给出明确错误。 */
        }
      })
      worker.once('error', (error) => {
        for (const item of pending.values()) {
          clearTimeout(item.timer)
          item.reject(error)
        }
        pending.clear()
      })
      worker.once('close', () => {
        for (const item of pending.values()) {
          clearTimeout(item.timer)
          item.reject(new Error(stderr || 'Everything 查询进程已退出'))
        }
        pending.clear()
        worker = undefined
        lines?.close()
        lines = undefined
      })
      worker.stdin.on('error', () => {})
    }
    const id = ++nextId
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(id)
        reject(new Error('Everything 响应超时，请检查索引和权限'))
        void stopSearch()
      }, 15000)
      pending.set(id, { resolve, reject, timer })
      worker.stdin.write(JSON.stringify({ ...request, id }) + '\n')
    })
  }
  return {
    inspect: inspectFiles,
    validate: validateRenames,
    /**
     * 对当前前台预览进行可取消的只读文件检查。
     * @param {object[]} entries 预览计划。
     * @returns {Promise<object>} 逐行错误。
     */
    review: (entries) => reviewRenames(entries, lifecycle.signal),
    /**
     * 将已确认的预览交给文件事务并使用工具私有恢复目录。
     * @param {object[]} entries 已确认文件计划。
     * @param {AbortSignal} signal 必要任务取消信号。
     * @returns {Promise<object[]>} 改名结果。
     */
    rename: (entries, signal) =>
      renameBatch(
        entries,
        path.join(window.tabdo.getPath('pluginData'), 'rename-recovery'),
        signal
      ),
    everything,
    stopSearch,
    preview: previewFile,
    /**
     * 统计待解散目录的规模与类型分布，供执行前预览。
     * @param {string} dir 待解散的目录绝对路径。
     * @param {{recursive?: boolean}} [options] 是否递归统计。
     * @param {AbortSignal} [signal] 只读扫描的取消信号。
     * @returns {Promise<object>} 文件、目录、大小与类型统计。
     */
    scanBreakTarget: (dir, options, signal) => scanBreakTarget(dir, options, signal),
    /**
     * 解散目录，把内容移到父目录并删除清空后的目录。
     * @param {string} dir 待解散的目录绝对路径。
     * @param {{recursive?: boolean, conflictStrategy?: string}} [options] 解散参数。
     * @param {AbortSignal} [signal] 必要任务的取消信号。
     * @returns {Promise<object>} 移动、删除、跳过与失败明细。
     */
    breakDirectory: (dir, options, signal) => breakDirectory(dir, options, signal),
    /**
     * 按解散记录把已移动项移回原位并重建空目录。
     * @param {object} record 解散结果记录。
     * @param {AbortSignal} [signal] 必要任务的取消信号。
     * @returns {Promise<object>} 恢复项与失败明细。
     */
    undoBreak: (record, signal) => undoBreak(record, signal)
  }
}
module.exports = {
  readImage,
  inspectFiles,
  validateRenames,
  reviewRenames,
  renameBatch,
  createFilesBridge,
  previewFile,
  scanBreakTarget,
  breakDirectory,
  undoBreak
}
