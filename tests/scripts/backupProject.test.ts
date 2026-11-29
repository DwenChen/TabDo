import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const {
  collectBackupEntries,
  createBackup,
  restoreBackup
} = require('../../scripts/backup-project.cjs')

let root: string

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'tabdo-backup-'))
})

afterEach(() => {
  expect(path.resolve(root).startsWith(path.join(os.tmpdir(), 'tabdo-backup-'))).toBe(true)
  fs.rmSync(root, { recursive: true, force: true })
})

describe('single latest project backup', () => {
  it('excludes dependencies, build outputs, caches, and previous backups while keeping only one latest archive', async () => {
    fs.mkdirSync(path.join(root, 'src'), { recursive: true })
    fs.mkdirSync(path.join(root, 'node_modules/pkg'), { recursive: true })
    fs.mkdirSync(path.join(root, 'dist'), { recursive: true })
    fs.mkdirSync(path.join(root, 'out'), { recursive: true })
    fs.mkdirSync(path.join(root, '.git/objects'), { recursive: true })
    fs.mkdirSync(path.join(root, '.backup'), { recursive: true })
    fs.writeFileSync(path.join(root, 'src/index.ts'), 'export const v = 1\n')
    fs.writeFileSync(path.join(root, 'node_modules/pkg/index.js'), 'ignored\n')
    fs.writeFileSync(path.join(root, 'dist/bundle.js'), 'ignored\n')
    fs.writeFileSync(path.join(root, 'out/main.js'), 'ignored\n')
    fs.writeFileSync(path.join(root, '.git/HEAD'), 'ref: refs/heads/main\n')
    fs.writeFileSync(path.join(root, '.backup/old-2026-01-01.tar.gz'), 'stale\n')

    expect(collectBackupEntries(root)).toEqual(['src/index.ts'])

    const first = await createBackup(root)
    expect(first.fileCount).toBe(1)
    expect(fs.readdirSync(path.join(root, '.backup')).sort()).toEqual([
      'latest.meta.json',
      'project_latest.tar.gz'
    ])

    fs.writeFileSync(path.join(root, 'src/index.ts'), 'export const v = 2\n')
    const second = await createBackup(root)
    expect(second.sha256).not.toBe(first.sha256)
    expect(fs.readdirSync(path.join(root, '.backup')).sort()).toEqual([
      'latest.meta.json',
      'project_latest.tar.gz'
    ])

    fs.writeFileSync(path.join(root, 'src/index.ts'), 'corrupted\n')
    const restored = await restoreBackup(root)
    expect(restored.restoredFiles).toBe(1)
    expect(fs.readFileSync(path.join(root, 'src/index.ts'), 'utf8')).toBe('export const v = 2\n')
  })
})
