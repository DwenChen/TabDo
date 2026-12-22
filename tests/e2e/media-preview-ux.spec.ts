import { expect, test, _electron as electron, type Page } from '@playwright/test'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import sharp from 'sharp'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import ffmpeg from 'ffmpeg-static'

const execute = promisify(execFile)

test('图片与视频编辑预览支持八手柄裁剪、防闪烁、时间轴选区试播与倍速同步', async ({
  browserName: _browserName
}, testInfo) => {
  test.skip(process.platform !== 'win32', '验证 Windows 工具视图截图与媒体编辑交互')
  test.setTimeout(150000)
  const root = path.resolve(__dirname, '../..')
  const temporary = await fs.mkdtemp(path.join(os.tmpdir(), 'tabdo-media-ux-'))
  const imageFile = path.join(temporary, 'sample.png')
  const videoFile = path.join(temporary, 'sample.mp4')
  await sharp({
    create: {
      width: 480,
      height: 320,
      channels: 4,
      background: { r: 25, g: 195, b: 125, alpha: 1 }
    }
  })
    .composite([
      {
        input: {
          create: {
            width: 200,
            height: 140,
            channels: 4,
            background: { r: 239, g: 68, b: 68, alpha: 1 }
          }
        },
        left: 140,
        top: 90
      }
    ])
    .png()
    .toFile(imageFile)
  await execute(
    ffmpeg!,
    [
      '-y',
      '-hide_banner',
      '-f',
      'lavfi',
      '-i',
      'testsrc=duration=3:size=320x200:rate=24',
      '-f',
      'lavfi',
      '-i',
      'sine=frequency=440:duration=3',
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-shortest',
      videoFile
    ],
    { windowsHide: true }
  )
  const env = {
    ...process.env,
    TABDO_E2E: '1',
    TABDO_SOURCE_PREVIEW: '1',
    TABDO_PREVIEW_OPEN_SETTINGS: '0',
    TABDO_DATA_ROOT: path.join(temporary, 'data'),
    TABDO_LEGACY_USER_DATA_PATH: path.join(temporary, 'legacy'),
    ELECTRON_RENDERER_URL: 'http://127.0.0.1:5174',
    TABDO_SETTING_DEV_SERVER_URL: 'http://127.0.0.1:15177'
  }
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({
    args: [path.join(root, 'scripts/preview-main.cjs')],
    cwd: root,
    env
  })
  try {
    const main = await app.firstWindow()
    await expect(main.locator('.plugin-host')).toBeAttached({ timeout: 20000 })
    await expect
      .poll(() =>
        main.evaluate(async () =>
          (await window.tabdo.getAllPlugins()).some((item) => item.name === 'system')
        )
      )
      .toBe(true)
    const plugin = await main.evaluate(async () =>
      (await window.tabdo.getAllPlugins()).find((item) => item.name === 'system')
    )

    /**
     * 打开指定媒体工具并聚焦独立视图。
     * @param code 功能码。
     * @param files 传入的测试文件。
     * @returns 新建的工具页面。
     */
    async function launch(code: string, files: string[]): Promise<Page> {
      const old = app
        .context()
        .pages()
        .filter((page) => page.url().startsWith('http://127.0.0.1:15178'))
      await main.evaluate(
        ({ plugin, code, files }) =>
          window.tabdo.launch({
            path: plugin!.path,
            type: 'plugin',
            featureCode: code,
            param: {
              type: 'files',
              payload: files.map((file) => ({
                path: file,
                name: file.split(/[\\/]/).pop(),
                isDirectory: false
              }))
            }
          }),
        { plugin, code, files }
      )
      await app.evaluate(({ app }) => {
        const load = (name: string): any =>
          process.mainModule!.require(app.getAppPath() + '/src/main/managers/' + name).default
        const win = load('windowManager.ts').getMainWindow()
        win.show()
        win.focus()
        load('pluginManager.ts').focusPluginView()
      })
      await expect
        .poll(() =>
          app
            .context()
            .pages()
            .some((page) => !old.includes(page) && page.url().startsWith('http://127.0.0.1:15178'))
        )
        .toBe(true)
      const next = app
        .context()
        .pages()
        .find((page) => !old.includes(page) && page.url().startsWith('http://127.0.0.1:15178'))!
      await expect.poll(() => old.every((page) => page.isClosed())).toBe(true)
      return next
    }

    /**
     * 直接截取插件可见区域并保存为 PNG。
     * @param page 当前工具页面。
     * @param name 文件名。
     * @returns 写入完成后的 Promise。
     */
    async function capture(page: Page, name: string): Promise<void> {
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve(undefined)))
          )
      )
      const data = await app.evaluate(
        async ({ webContents }, url) =>
          (
            await webContents
              .getAllWebContents()
              .find((entry) => entry.getURL() === url)!
              .capturePage()
          )
            .toPNG()
            .toString('base64'),
        page.url()
      )
      await fs.writeFile(testInfo.outputPath(name), Buffer.from(data, 'base64'))
    }

    // 图片编辑：圆角透明棋盘格、放大弹窗 + Esc、八手柄自由裁剪与边缘固定比例约束。
    let tools = await launch('image-batch', [imageFile])
    await expect(tools.locator('.media-row')).toHaveCount(1, { timeout: 25000 })
    await tools.getByRole('button', { name: '添加圆角', exact: true }).click()
    await expect(tools.locator('.preview-caption')).toHaveText('输出 480 × 320', { timeout: 15000 })
    await expect(tools.locator('.preview-frame.checkerboard')).toBeVisible()
    await capture(tools, 'media-image-corner-ux.png')
    await tools.getByRole('button', { name: '放大预览', exact: true }).click()
    await expect(tools.getByRole('dialog', { name: '媒体预览' })).toBeVisible()
    await tools.keyboard.press('Escape')
    await expect(tools.getByRole('dialog', { name: '媒体预览' })).toHaveCount(0)

    await tools.getByRole('button', { name: '裁剪', exact: true }).click()
    await expect(tools.locator('.crop-handle')).toHaveCount(8)
    await expect(tools.locator('.crop-grid')).toBeVisible()
    await expect(tools.locator('.crop-badge')).toHaveText('480 × 320 px')
    const box = (await tools.locator('.manual-crop').boundingBox())!
    const east = (await tools.locator('.crop-handle.e').boundingBox())!
    await tools.mouse.move(east.x + east.width / 2, east.y + east.height / 2)
    await tools.mouse.down()
    await tools.mouse.move(box.x + box.width * 0.75, east.y + east.height / 2, { steps: 6 })
    await tools.mouse.up()
    await expect(tools.locator('.crop-badge')).not.toHaveText('480 × 320 px')
    await capture(tools, 'media-image-crop-ux.png')
    await tools.getByRole('button', { name: '1:1', exact: true }).click()
    await expect(tools.locator('.crop-handle')).toHaveCount(4)
    const cropAfterRatio = (await tools.locator('.crop-box').boundingBox())!
    expect(cropAfterRatio.x).toBeGreaterThanOrEqual(box.x - 1)
    expect(cropAfterRatio.x + cropAfterRatio.width).toBeLessThanOrEqual(box.x + box.width + 1)

    // 视频编辑：时间轴微调、选区高亮条、保留终点、跨模式保留播放帧、倍速实时属性同步。
    tools = await launch('video-batch', [videoFile])
    await expect(tools.locator('.media-row')).toHaveCount(1, { timeout: 25000 })
    await tools.getByRole('button', { name: '时长裁剪', exact: true }).click()
    await expect(tools.locator('.timeline-trim-range')).toBeVisible()
    await tools.getByLabel('预览时间', { exact: true }).fill('0.6')
    await tools.getByRole('button', { name: '当前位置设为起点', exact: true }).click()
    await tools.getByRole('button', { name: '前进 0.1 秒', exact: true }).click()
    await expect(tools.getByLabel('预览时间', { exact: true })).toHaveValue('0.7')
    await tools.getByLabel('预览时间', { exact: true }).fill('1.8')
    await tools.getByRole('button', { name: '当前位置设为终点', exact: true }).click()
    await expect(tools.getByLabel('片段时长（秒）', { exact: true })).toHaveValue('1.2')
    // 将起点前移到 0.9 秒时，应保留 1.8 秒终点并自动重算时长为 0.9 秒。
    await tools.getByLabel('预览时间', { exact: true }).fill('0.9')
    await tools.getByRole('button', { name: '当前位置设为起点', exact: true }).click()
    await expect(tools.getByLabel('片段时长（秒）', { exact: true })).toHaveValue('0.9')
    await capture(tools, 'media-video-trim-ux.png')
    await tools.getByRole('button', { name: '重置区间', exact: true }).click()
    await expect(tools.getByLabel('开始位置（秒）', { exact: true })).toHaveValue('0')
    await expect(tools.getByLabel('片段时长（秒）', { exact: true })).toHaveValue('')

    await tools.getByLabel('预览时间', { exact: true }).fill('1.1')
    await tools.getByRole('button', { name: '画面裁剪', exact: true }).click()
    await expect(tools.getByLabel('预览时间', { exact: true })).toHaveValue('1.1')
    await expect(tools.locator('.crop-handle')).toHaveCount(8)
    await capture(tools, 'media-video-crop-ux.png')

    await tools.getByRole('button', { name: '视频加速', exact: true }).click()
    await expect
      .poll(() =>
        tools.locator('.media-preview video').evaluate((el: HTMLVideoElement) => el.playbackRate)
      )
      .toBe(2)
    await tools.getByRole('button', { name: '1.5×', exact: true }).click()
    await expect
      .poll(() =>
        tools.locator('.media-preview video').evaluate((el: HTMLVideoElement) => el.playbackRate)
      )
      .toBe(1.5)
  } finally {
    await app.close().catch(() => {})
    await fs.rm(temporary, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  }
})
