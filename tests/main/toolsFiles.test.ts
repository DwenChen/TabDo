import { describe, it, expect, vi } from 'vitest'
import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import { createRequire } from 'node:module'
import AdmZip from 'adm-zip'
const require = createRequire(import.meta.url)
const {
  inspectFiles,
  reviewRenames,
  validateRenames,
  renameBatch,
  previewFile
} = require('../../internal-plugins/system/public/tools-files.cjs')

/**
 * 在专用临时目录中运行文件事务用例，并在结束后清理夹具。
 * @param operation 用例操作。
 * @returns 用例完成后的 Promise。
 */
async function fixture(operation: (root: string) => Promise<void>): Promise<void> {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'tabdo-rename-'))
  try {
    await operation(root)
  } finally {
    vi.restoreAllMocks()
    await fs.rm(root, { recursive: true, force: true })
  }
}

describe('built-in file rename transactions', () => {
  it('collects every preview conflict without modifying files, and accepts swaps', () =>
    fixture(async (root) => {
      const names = ['a.txt', 'b.txt', 'occupied.txt']
      await Promise.all(names.map((name) => fs.writeFile(path.join(root, name), name)))
      const [a, b] = await inspectFiles(names.slice(0, 2).map((name) => path.join(root, name)))
      expect(
        await reviewRenames([
          { ...a, newName: 'occupied.txt' },
          { ...b, newName: 'invalid/name' }
        ])
      ).toEqual({ [a.path]: '目标已存在', [b.path]: '文件名无效' })
      expect(
        await reviewRenames([
          { ...a, newName: 'same.txt' },
          { ...b, newName: 'same.txt' }
        ])
      ).toEqual({ [a.path]: '目标名称重复', [b.path]: '目标名称重复' })
      expect(
        await reviewRenames([
          { ...a, newName: 'b.txt' },
          { ...b, newName: 'a.txt' }
        ])
      ).toEqual({})
      await fs.writeFile(a.path, 'changed content')
      expect(await reviewRenames([{ ...a, newName: 'new.txt' }])).toEqual({
        [a.path]: '文件已变化，请刷新预览'
      })
      expect(await fs.readFile(b.path, 'utf8')).toBe('b.txt')
      expect(await fs.readdir(root)).toEqual(names)
    }))
  it('bounds text previews and reports folder contents without recursively scanning', () =>
    fixture(async (root) => {
      const file = path.join(root, 'large # 文本.txt')
      await fs.writeFile(file, 'a'.repeat(150000))
      const preview = await previewFile(file)
      expect(preview.type).toBe('text')
      expect(preview.content.length).toBe(128 * 1024)
      expect(preview.truncated).toBe(true)
      const directory = await previewFile(root)
      expect(directory.type).toBe('folder')
      expect(directory.entries.map((entry: any) => entry.name)).toContain('large # 文本.txt')
    }))
  it('previews PDF, DOCX, XLSX, PPTX, RTF, CSV, misnamed DOC, and truncated UTF-8 text cleanly', () =>
    fixture(async (root) => {
      // PDF：返回内置浏览器可用 URL（带隐藏工具栏参数）
      const pdfPath = path.join(root, 'sample # 报告.pdf')
      await fs.writeFile(pdfPath, '%PDF-1.4\n%test\n')
      const pdfPreview = await previewFile(pdfPath)
      expect(pdfPreview.type).toBe('pdf')
      expect(pdfPreview.docKind).toBe('PDF')
      expect(pdfPreview.content).toContain('#toolbar=0&navpanes=0&view=FitH')

      // DOCX：仅解析 word/document.xml 并保留段落与 XML 实体解码
      const docxPath = path.join(root, 'report.docx')
      const docx = new AdmZip()
      docx.addFile(
        'word/document.xml',
        Buffer.from(
          '<?xml version="1.0" encoding="UTF-8"?><w:document><w:body><w:p><w:r><w:t>你好 &amp; 世界</w:t></w:r></w:p><w:p><w:r><w:t>第二段</w:t></w:r></w:p></w:body></w:document>'
        )
      )
      docx.writeZip(docxPath)
      const docxPreview = await previewFile(docxPath)
      expect(docxPreview.type).toBe('document')
      expect(docxPreview.docKind).toBe('Word')
      expect(docxPreview.content).toBe('你好 & 世界\n第二段')

      // 伪装成 .doc 的 DOCX 按文件头自动识别
      const fakeDocPath = path.join(root, 'legacy-fake.doc')
      await fs.copyFile(docxPath, fakeDocPath)
      const fakeDocPreview = await previewFile(fakeDocPath)
      expect(fakeDocPreview.type).toBe('document')
      expect(fakeDocPreview.docKind).toBe('Word')
      expect(fakeDocPreview.content).toContain('你好 & 世界')

      // XLSX：解析共享字符串与首表单元格
      const xlsxPath = path.join(root, 'sheet.xlsx')
      const xlsx = new AdmZip()
      xlsx.addFile(
        'xl/sharedStrings.xml',
        Buffer.from('<sst><si><t>姓名</t></si><si><t>分数</t></si><si><t>张三</t></si></sst>')
      )
      xlsx.addFile(
        'xl/worksheets/sheet1.xml',
        Buffer.from(
          '<worksheet><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c></row><row r="2"><c r="A2" t="s"><v>2</v></c><c r="B2"><v>98</v></c></row></sheetData></worksheet>'
        )
      )
      xlsx.writeZip(xlsxPath)
      const xlsxPreview = await previewFile(xlsxPath)
      expect(xlsxPreview.type).toBe('table')
      expect(xlsxPreview.docKind).toBe('Excel')
      expect(xlsxPreview.rows).toEqual([
        ['姓名', '分数'],
        ['张三', '98']
      ])

      // PPTX：读取前序幻灯片文本
      const pptxPath = path.join(root, 'deck.pptx')
      const pptx = new AdmZip()
      pptx.addFile(
        'ppt/slides/slide1.xml',
        Buffer.from('<p:sld><a:p><a:r><a:t>封面标题</a:t></a:r></a:p></p:sld>')
      )
      pptx.writeZip(pptxPath)
      const pptxPreview = await previewFile(pptxPath)
      expect(pptxPreview.type).toBe('document')
      expect(pptxPreview.docKind).toBe('PowerPoint')
      expect(pptxPreview.content).toContain('第 1 页\n封面标题')

      // RTF：提取正文与 Unicode 转义并跳过 fonttbl
      const rtfPath = path.join(root, 'note.rtf')
      await fs.writeFile(
        rtfPath,
        '{\\rtf1\\ansi{\\fonttbl{\\f0 Consolas;}}\\u20013?\\u25991?\\par Hello RTF}'
      )
      const rtfPreview = await previewFile(rtfPath)
      expect(rtfPreview.type).toBe('document')
      expect(rtfPreview.docKind).toBe('RTF')
      expect(rtfPreview.content).toBe('中文\nHello RTF')

      // CSV：支持带双引号逗号字段
      const csvPath = path.join(root, 'data.csv')
      await fs.writeFile(csvPath, '名称,备注\n"A,B",123\n')
      const csvPreview = await previewFile(csvPath)
      expect(csvPreview.type).toBe('table')
      expect(csvPreview.docKind).toBe('CSV')
      expect(csvPreview.rows).toEqual([
        ['名称', '备注'],
        ['A,B', '123']
      ])

      // 截断的 UTF-8 多字节边界不得出现乱码替换符
      const utf8Path = path.join(root, 'cjk-large.txt')
      await fs.writeFile(utf8Path, '中'.repeat(50000), 'utf8')
      const utf8Preview = await previewFile(utf8Path)
      expect(utf8Preview.type).toBe('text')
      expect(utf8Preview.truncated).toBe(true)
      expect(utf8Preview.content.endsWith('\ufffd')).toBe(false)
      expect(utf8Preview.content.startsWith('中中中')).toBe(true)

      // 旧版二进制 .doc：提取 UTF-16LE 可读文本摘要
      const docPath = path.join(root, 'binary.doc')
      const oleHeader = Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])
      const textUtf16 = Buffer.from('旧版Word可读摘要正文', 'utf16le')
      await fs.writeFile(
        docPath,
        Buffer.concat([oleHeader, Buffer.alloc(16), textUtf16, Buffer.alloc(8)])
      )
      const docPreview = await previewFile(docPath)
      expect(docPreview.type).toBe('document')
      expect(docPreview.docKind).toBe('Word (旧版)')
      expect(docPreview.content).toContain('旧版Word可读摘要正文')
      expect(docPreview.notice).toBeTruthy()
    }))
  it('renames a real batch and leaves no temporary files', () =>
    fixture(async (root) => {
      const file = path.join(root, 'a.txt')
      await fs.writeFile(file, 'original')
      const [entry] = await inspectFiles([file])
      expect(
        await renameBatch([{ ...entry, newName: 'new.txt' }], path.join(root, 'journal'))
      ).toMatchObject([{ previousPath: file, path: path.join(root, 'new.txt') }])
      expect(await fs.readFile(path.join(root, 'new.txt'), 'utf8')).toBe('original')
      expect(await fs.readdir(path.join(root, 'journal'))).toEqual([])
      expect((await fs.readdir(root)).filter((name) => name.startsWith('.tabdo-'))).toEqual([])
    }))
  it('supports swap and case-only names without overwriting content', () =>
    fixture(async (root) => {
      const a = path.join(root, 'alpha.txt'),
        b = path.join(root, 'beta.txt')
      await fs.writeFile(a, 'A')
      await fs.writeFile(b, 'B')
      const [ea, eb] = await inspectFiles([a, b])
      await renameBatch(
        [
          { ...ea, newName: 'beta.txt' },
          { ...eb, newName: 'alpha.txt' }
        ],
        path.join(root, 'journal')
      )
      expect(await fs.readFile(a, 'utf8')).toBe('B')
      expect(await fs.readFile(b, 'utf8')).toBe('A')
      const [entry] = await inspectFiles([a])
      await renameBatch([{ ...entry, newName: 'ALPHA.txt' }], path.join(root, 'journal'))
      expect(await fs.readFile(path.join(root, 'ALPHA.txt'), 'utf8')).toBe('B')
    }))
  it.each(['../escape', 'CON.txt', 'x?.txt', 'name.', 'name ', '', 'a\0b'])(
    'rejects invalid names: %s',
    (name) =>
      fixture(async (root) => {
        const file = path.join(root, 'a.txt')
        await fs.writeFile(file, 'safe')
        const [entry] = await inspectFiles([file])
        await expect(validateRenames([{ ...entry, newName: name }])).rejects.toThrow('无效文件名')
        expect(await fs.readFile(file, 'utf8')).toBe('safe')
      })
  )
  it('refuses existing targets, duplicate targets and changed source files', () =>
    fixture(async (root) => {
      const a = path.join(root, 'a.txt'),
        b = path.join(root, 'b.txt')
      await fs.writeFile(a, 'A')
      await fs.writeFile(b, 'B')
      const [ea, eb] = await inspectFiles([a, b])
      await expect(validateRenames([{ ...ea, newName: 'b.txt' }])).rejects.toThrow('目标已存在')
      await expect(
        validateRenames([
          { ...ea, newName: 'same.txt' },
          { ...eb, newName: 'same.txt' }
        ])
      ).rejects.toThrow('目标名称重复')
      await fs.writeFile(a, 'changed')
      await expect(validateRenames([{ ...ea, newName: 'new.txt' }])).rejects.toThrow('文件已变化')
    }))
  it('refuses a directory mixed with its own children', () =>
    fixture(async (root) => {
      const parent = path.join(root, 'folder')
      await fs.mkdir(parent)
      await fs.writeFile(path.join(parent, 'file'), 'safe')
      const [directory, file] = await inspectFiles([parent, path.join(parent, 'file')])
      await expect(
        validateRenames([
          { ...directory, newName: 'renamed' },
          { ...file, newName: 'child' }
        ])
      ).rejects.toThrow('父目录')
    }))
  it('rolls back a failure during the publish stage', () =>
    fixture(async (root) => {
      const a = path.join(root, 'a.txt'),
        b = path.join(root, 'b.txt')
      await fs.writeFile(a, 'A')
      await fs.writeFile(b, 'B')
      const entries = await inspectFiles([a, b])
      const original = fs.rename.bind(fs)
      let calls = 0
      vi.spyOn(fs, 'rename').mockImplementation(async (source, target) => {
        if (++calls === 4) throw new Error('fixture failure')
        await original(source, target)
      })
      await expect(
        renameBatch(
          entries.map((entry: any, index: number) => ({ ...entry, newName: `out-${index}.txt` })),
          path.join(root, 'journal')
        )
      ).rejects.toThrow('fixture failure')
      expect(await fs.readFile(a, 'utf8')).toBe('A')
      expect(await fs.readFile(b, 'utf8')).toBe('B')
      expect((await fs.readdir(root)).filter((name) => name.startsWith('.tabdo-'))).toEqual([])
    }))
  it('aborts before mutation and retains original data', () =>
    fixture(async (root) => {
      const a = path.join(root, 'a.txt')
      await fs.writeFile(a, 'A')
      const [entry] = await inspectFiles([a])
      const controller = new AbortController()
      controller.abort()
      await expect(
        renameBatch(
          [{ ...entry, newName: 'new.txt' }],
          path.join(root, 'journal'),
          controller.signal
        )
      ).rejects.toThrow('取消')
      expect(await fs.readFile(a, 'utf8')).toBe('A')
    }))
})
