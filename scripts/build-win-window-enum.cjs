const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const source = path.join(root, 'scripts', 'win-window-enum.cs')
const output = path.join(root, 'resources', 'win-window-enum.exe')

/**
 * 定位 Windows 系统内置的 .NET Framework 4.x C# 编译器。
 * @returns 可用的 `csc.exe` 绝对路径，非 Windows 或缺失时返回空串。
 */
function findCsc() {
  if (process.platform !== 'win32') return ''
  const winDir = process.env.WINDIR || process.env.SystemRoot || 'C:\\Windows'
  const candidates = [
    path.join(winDir, 'Microsoft.NET', 'Framework64', 'v4.0.30319', 'csc.exe'),
    path.join(winDir, 'Microsoft.NET', 'Framework', 'v4.0.30319', 'csc.exe')
  ]
  return candidates.find((candidate) => fs.existsSync(candidate)) || ''
}

/**
 * 按需将 C# 源码编译为轻量原生 `resources/win-window-enum.exe`，源文件未变时直接复用。
 * @returns 无返回值。
 */
function build() {
  if (process.platform !== 'win32') return
  const csc = findCsc()
  if (!csc) {
    console.warn('[win-window-enum] 未找到系统 csc.exe，跳过构建')
    return
  }
  if (fs.existsSync(output)) {
    const srcTime = fs.statSync(source).mtimeMs
    const outTime = fs.statSync(output).mtimeMs
    if (outTime >= srcTime) return
  }
  execFileSync(
    csc,
    ['/nologo', '/optimize+', '/target:exe', '/platform:x64', `/out:${output}`, source],
    { windowsHide: true, stdio: 'inherit' }
  )
  console.log(`Built ${path.relative(root, output)} (${fs.statSync(output).size} bytes)`)
}

if (require.main === module) build()
module.exports = { build }
