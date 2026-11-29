const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const tar = require('tar')

const projectRoot = path.resolve(__dirname, '..')
const BACKUP_DIR_NAME = '.backup'
const ARCHIVE_NAME = 'project_latest.tar.gz'
const META_NAME = 'latest.meta.json'

const EXCLUDED_DIRS = new Set([
  '.backup',
  'node_modules',
  '.venv',
  'vendor',
  'dist',
  'out',
  '.cache',
  'logs',
  'tmp',
  '.git',
  '.local',
  '.artifacts',
  'test-results',
  'playwright-report',
  '.history',
  '.idea',
  '.cursor',
  '.shared',
  '.pnpm-store',
  '.sanshu-memory',
  '.ztools-api-types-source',
  '.vscode',
  '.screenshots',
  '.trae-html-share-packages'
])

const EXCLUDED_RELATIVE_PATHS = new Set([
  'resources/call-ai-runtime',
  'resources/call-ai-agent.cjs',
  'resources/call-ai-agent.LICENSE.txt',
  'internal-plugins/system/public/presentation-backend.cjs',
  'internal-plugins/system/public/presentation-preload.cjs'
])

/**
 * 判断相对路径是否属于备份排除范围，防止备份递归或包含依赖与构建产物。
 * @param {string} relative 正斜杠分隔的工作区相对路径。
 * @param {string} name 当前条目名称。
 * @returns {boolean} 需要排除时返回 true。
 */
function isExcluded(relative, name) {
  if (EXCLUDED_DIRS.has(name)) return true
  if (EXCLUDED_RELATIVE_PATHS.has(relative)) return true
  if (name === '__pycache__' || name === '.DS_Store' || name === '.eslintcache') return true
  if (/\.(?:pyc|tsbuildinfo)$/.test(name) || /\.log(?:\..*)?$/.test(name)) return true
  return false
}

/**
 * 收集工作区内需要纳入备份的相对文件路径清单。
 * @param {string} root 项目根目录。
 * @param {string} prefix 当前扫描的相对目录前缀。
 * @returns {string[]} 按路径排序的相对文件清单。
 */
function collectBackupEntries(root, prefix = '') {
  const targetDir = prefix ? path.join(root, prefix) : root
  const result = []
  for (const entry of fs.readdirSync(targetDir, { withFileTypes: true })) {
    // 跳过符号链接或重解析点，避免备份越出工作区边界。
    if (entry.isSymbolicLink()) continue
    const relative = prefix ? prefix + '/' + entry.name : entry.name
    if (isExcluded(relative, entry.name)) continue
    if (entry.isDirectory()) result.push(...collectBackupEntries(root, relative))
    else if (entry.isFile()) result.push(relative)
  }
  return prefix ? result : result.sort()
}

/**
 * 计算指定文件的 SHA-256 摘要，用于校验备份完整性。
 * @param {string} filePath 待计算的文件路径。
 * @returns {string} 小写十六进制 SHA-256 字符串。
 */
function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex')
}

/**
 * 清理备份目录中的多余文件，仅保留最新一份有效归档及其元数据。
 * @param {string} backupDir 备份目录绝对路径。
 * @returns {void} 无返回值。
 */
function pruneBackupDirectory(backupDir) {
  const allowed = new Set([ARCHIVE_NAME, META_NAME])
  for (const entry of fs.readdirSync(backupDir, { withFileTypes: true })) {
    if (allowed.has(entry.name)) continue
    fs.rmSync(path.join(backupDir, entry.name), { recursive: true, force: true })
  }
}

/**
 * 在每次实质性改动前生成单份最新项目备份，校验通过后原子替换旧备份。
 * @param {string} root 项目根目录，默认为当前仓库根目录。
 * @returns {Promise<{archive: string, fileCount: number, bytes: number, sha256: string, createdAt: string}>} 最新备份的摘要信息。
 * @throws {Error} 打包失败、校验失败或工作区无有效文件时抛出。
 */
async function createBackup(root = projectRoot) {
  // 准备：收集排除依赖、构建产物与缓存后的工作区文件清单。
  const entries = collectBackupEntries(root)
  if (entries.length === 0) throw new Error('No eligible files found to back up')

  const backupDir = path.join(root, BACKUP_DIR_NAME)
  fs.mkdirSync(backupDir, { recursive: true })
  const tempArchive = path.join(backupDir, ARCHIVE_NAME + '.tmp')
  const finalArchive = path.join(backupDir, ARCHIVE_NAME)
  const metaFile = path.join(backupDir, META_NAME)
  fs.rmSync(tempArchive, { force: true })

  // 生成新备份到临时归档，避免中断时破坏既有备份。
  await tar.c(
    {
      gzip: true,
      file: tempArchive,
      cwd: root,
      portable: true
    },
    entries
  )

  // 校验完整性：读取归档目录表确认条数与清单一致。
  let archivedCount = 0
  await tar.t({
    file: tempArchive,
    onReadEntry: () => {
      archivedCount++
    }
  })
  if (archivedCount !== entries.length) {
    fs.rmSync(tempArchive, { force: true })
    throw new Error(
      `Backup verification mismatch: expected ${entries.length}, got ${archivedCount}`
    )
  }

  const sha256 = sha256File(tempArchive)
  const bytes = fs.statSync(tempArchive).size
  const createdAt = new Date().toISOString()

  // 原子替换旧备份并清理冗余残留，确保最多仅存留一份最新备份。
  fs.rmSync(finalArchive, { force: true })
  fs.renameSync(tempArchive, finalArchive)
  fs.writeFileSync(
    metaFile,
    JSON.stringify(
      { archive: ARCHIVE_NAME, fileCount: entries.length, bytes, sha256, createdAt },
      null,
      2
    ) + '\n'
  )
  pruneBackupDirectory(backupDir)

  return {
    archive: BACKUP_DIR_NAME + '/' + ARCHIVE_NAME,
    fileCount: entries.length,
    bytes,
    sha256,
    createdAt
  }
}

/**
 * 校验并从 .backup/project_latest.tar.gz 恢复工作区文件。
 * @param {string} root 项目根目录，默认为当前仓库根目录。
 * @returns {Promise<{restoredFiles: number, sha256: string}>} 恢复的文件数与校验摘要。
 * @throws {Error} 备份缺失、摘要不匹配或解压失败时抛出。
 */
async function restoreBackup(root = projectRoot) {
  const backupDir = path.join(root, BACKUP_DIR_NAME)
  const archive = path.join(backupDir, ARCHIVE_NAME)
  const metaFile = path.join(backupDir, META_NAME)
  if (!fs.existsSync(archive)) throw new Error('Backup archive does not exist: ' + archive)

  // 校验：核对归档摘要与元数据是否一致。
  const actualSha = sha256File(archive)
  if (fs.existsSync(metaFile)) {
    const meta = JSON.parse(fs.readFileSync(metaFile, 'utf8'))
    if (meta.sha256 && meta.sha256 !== actualSha)
      throw new Error('Backup integrity check failed: SHA-256 mismatch')
  }

  // 解压恢复前先清点条目，确保归档路径均位于工作区内。
  let restoredFiles = 0
  await tar.t({
    file: archive,
    onReadEntry: (entry) => {
      const normalized = path.normalize(entry.path)
      if (path.isAbsolute(normalized) || normalized.startsWith('..'))
        throw new Error('Unsafe path inside backup archive: ' + entry.path)
      restoredFiles++
    }
  })

  await tar.x({
    file: archive,
    cwd: root
  })

  return { restoredFiles, sha256: actualSha }
}

module.exports = {
  isExcluded,
  collectBackupEntries,
  createBackup,
  restoreBackup
}

if (require.main === module) {
  const action = process.argv[2] || 'create'
  const task =
    action === 'create'
      ? createBackup(projectRoot)
      : action === 'restore'
        ? restoreBackup(projectRoot)
        : Promise.reject(new Error('Usage: node scripts/backup-project.cjs [create|restore]'))
  task
    .then((result) => {
      console.log(JSON.stringify(result, null, 2))
    })
    .catch((error) => {
      console.error(error.message)
      process.exitCode = 1
    })
}
