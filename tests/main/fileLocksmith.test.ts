import { describe, expect, it } from 'vitest'
import { spawn, type ChildProcess } from 'node:child_process'
import fs from 'node:fs/promises'
import { createRequire } from 'node:module'
import os from 'node:os'
import path from 'node:path'

const require = createRequire(import.meta.url)
const {
  createFileLocksmithBridge
} = require('../../internal-plugins/system/public/file-locksmith.cjs')

const runWindows = process.platform === 'win32' ? it : it.skip

describe('file locksmith folder handle detection', () => {
  runWindows(
    'detects and terminates a process holding a folder or subfolder working directory handle even when all inner files are unlocked',
    async () => {
      const temporary = await fs.mkdtemp(path.join(os.tmpdir(), 'tabdo-locksmith-unit-'))
      const folderWithUnlockedFile = path.join(temporary, 'unlocked-files-folder')
      const nestedSub = path.join(folderWithUnlockedFile, 'nested', 'dir')
      const emptyFolder = path.join(temporary, 'empty-locked-folder')
      await fs.mkdir(nestedSub, { recursive: true })
      await fs.mkdir(emptyFolder, { recursive: true })
      await fs.writeFile(path.join(nestedSub, 'free.txt'), 'unlocked file')

      let holderNested: ChildProcess | undefined
      let holderEmpty: ChildProcess | undefined
      const controller = new AbortController()
      const bridge = createFileLocksmithBridge({
        signal: controller.signal,
        addCleanup: () => {}
      })

      try {
        holderNested = spawn(
          'powershell.exe',
          ['-NoProfile', '-NonInteractive', '-Command', 'Start-Sleep 30'],
          { cwd: nestedSub, windowsHide: true, stdio: 'ignore' }
        )
        holderEmpty = spawn(
          'powershell.exe',
          ['-NoProfile', '-NonInteractive', '-Command', 'Start-Sleep 30'],
          { cwd: emptyFolder, windowsHide: true, stdio: 'ignore' }
        )
        await new Promise((resolve) => setTimeout(resolve, 1000))

        const result = await bridge.scan([folderWithUnlockedFile, emptyFolder], controller.signal)
        expect(result.errors).toEqual([])
        expect(result.processes).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              pid: holderNested.pid,
              files: expect.arrayContaining([folderWithUnlockedFile])
            }),
            expect.objectContaining({
              pid: holderEmpty.pid,
              files: expect.arrayContaining([emptyFolder])
            })
          ])
        )

        const killResult = await bridge.kill(
          [holderNested.pid!, holderEmpty.pid!],
          controller.signal
        )
        expect(killResult.results).toEqual([
          expect.objectContaining({ pid: holderNested.pid, success: true }),
          expect.objectContaining({ pid: holderEmpty.pid, success: true })
        ])

        await new Promise((resolve) => setTimeout(resolve, 300))
        const afterKill = await bridge.scan(
          [folderWithUnlockedFile, emptyFolder],
          controller.signal
        )
        expect(afterKill.processes).toEqual([])
      } finally {
        holderNested?.kill()
        holderEmpty?.kill()
        await bridge.stop()
        await fs.rm(temporary, { recursive: true, force: true })
      }
    },
    60000
  )
})
