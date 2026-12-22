import { test, expect, _electron as electron, type Page } from '@playwright/test'
import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import { readWindowIdentity, trackWindowIdentities } from '../fixtures/windowIdentity'

test('web quick open config, matched text/image, native recorder output and cleanup', async ({
  browserName: _browserName
}, testInfo) => {
  test.setTimeout(180000)
  const root = path.resolve(__dirname, '../..'),
    temporary = await fs.mkdtemp(path.join(os.tmpdir(), 'tabdo-recorder-web-'))
  const environment = {
    ...process.env,
    TABDO_E2E: '1',
    TABDO_SOURCE_PREVIEW: '1',
    TABDO_PREVIEW_OPEN_SETTINGS: '0',
    TABDO_DATA_ROOT: path.join(temporary, 'data'),
    TABDO_LEGACY_USER_DATA_PATH: path.join(temporary, 'legacy'),
    ELECTRON_RENDERER_URL: 'http://127.0.0.1:5174',
    TABDO_SETTING_DEV_SERVER_URL: 'http://127.0.0.1:15177'
  }
  delete environment.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({
    args: [path.join(root, 'scripts/preview-main.cjs')],
    cwd: root,
    env: environment
  })
  const logs: string[] = []
  app.process().stdout?.on('data', (data) => logs.push(String(data)))
  app.process().stderr?.on('data', (data) => logs.push(String(data)))
  try {
    await trackWindowIdentities(app)
    const main = await app.firstWindow()
    await expect(main.locator('.plugin-host')).toBeAttached()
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
     * 启动管理界面并等待本次新页面。
     * @param code 子组件指令。
     * @returns 新建的工具页面。
     */
    async function launch(code: string): Promise<Page> {
      const old = app
        .context()
        .pages()
        .filter((page) => page.url().startsWith('http://127.0.0.1:15178'))
      await main.evaluate(
        async ({ plugin, code }) =>
          window.tabdo.launch({ path: plugin!.path, type: 'plugin', featureCode: code }),
        { plugin, code }
      )
      await app.evaluate(({ app }) => {
        const manager = process.mainModule!.require(
          app.getAppPath() + '/src/main/managers/windowManager.ts'
        ).default
        manager.getMainWindow().show()
        manager.getMainWindow().focus()
        process
          .mainModule!.require(app.getAppPath() + '/src/main/managers/pluginManager.ts')
          .default.focusPluginView()
      })
      await expect
        .poll(() =>
          app
            .context()
            .pages()
            .some((page) => !old.includes(page) && page.url().startsWith('http://127.0.0.1:15178'))
        )
        .toBe(true)
      return app
        .context()
        .pages()
        .find((page) => !old.includes(page) && page.url().startsWith('http://127.0.0.1:15178'))!
    }
    /**
     * 直接截取稳定正文所在的工具 WebContentsView。
     * @param page 工具页面。
     * @param name 截图文件名。
     * @returns 截图保存完成后的 Promise。
     */
    async function capture(page: Page, name: string): Promise<void> {
      await page.evaluate(() => {
        document.body.style.background = matchMedia('(prefers-color-scheme: dark)').matches
          ? '#202020'
          : '#ffffff'
      })
      await page.evaluate(
        () =>
          new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
          )
      )
      await fs.writeFile(
        testInfo.outputPath(name),
        Buffer.from(
          await app.evaluate(
            async ({ webContents }, url) =>
              (
                await webContents
                  .getAllWebContents()
                  .find((item) => item.getURL() === url)!
                  .capturePage()
              )
                .toPNG()
                .toString('base64'),
            page.url()
          ),
          'base64'
        )
      )
    }
    let tools = await launch('web-quick-open')
    await expect(tools.getByLabel('搜索网址')).toHaveCount(3)
    // 初始安装只勾选 Bing，文字网站和识图引擎各保持一个默认选择。
    await expect(tools.getByLabel('启用百度')).not.toBeChecked()
    await expect(tools.getByLabel('启用Bing')).toBeChecked()
    await expect(tools.getByLabel('启用Google')).not.toBeChecked()
    await tools.getByLabel('搜索文字').fill('中文 &?#')
    await tools.getByRole('button', { name: '保存设置' }).click()
    await expect(tools.getByRole('status')).toHaveText('已保存')
    await capture(tools, 'web-quick-open-light.png')
    await tools.emulateMedia({ colorScheme: 'dark' })
    await expect(tools.locator('.quick-open')).toHaveCSS('color', 'rgb(224, 224, 224)')
    await capture(tools, 'web-quick-open-dark.png')
    await app.evaluate(({ shell }) => {
      ;(globalThis as any).__quickLinks = []
      shell.openExternal = async (url) => {
        ;(globalThis as any).__quickLinks.push(url)
      }
    })
    await tools.getByRole('button', { name: '文本搜索', exact: true }).click()
    await expect
      .poll(() => app.evaluate(() => (globalThis as any).__quickLinks))
      .toContain('https://www.bing.com/search?q=%E4%B8%AD%E6%96%87%20%26%3F%23')
    await expect.poll(() => tools.isClosed()).toBe(true)
    tools = await launch('web-quick-open')
    await expect(tools.getByLabel('启用百度')).not.toBeChecked()
    await tools.getByLabel('启用百度').check()
    await tools.getByLabel('搜索文字').fill('native-menu')
    await tools.getByRole('button', { name: '文本搜索', exact: true }).click()
    await expect
      .poll(() =>
        app
          .context()
          .pages()
          .some((page) => page.url().includes('quick-menu.html'))
      )
      .toBe(true)
    const menu = app
      .context()
      .pages()
      .find((page) => page.url().includes('quick-menu.html'))!
    await expect(menu.getByRole('menuitem')).toHaveText(['百度', 'Bing'])
    expect(await menu.evaluate(() => innerWidth)).toBeLessThanOrEqual(260)
    await menu.getByRole('menuitem', { name: 'Bing', exact: true }).click()
    await expect
      .poll(() => app.evaluate(() => (globalThis as any).__quickLinks))
      .toContain('https://www.bing.com/search?q=native-menu')
    await expect.poll(() => tools.isClosed()).toBe(true)
    await expect.poll(() => menu.isClosed()).toBe(true)
    tools = await launch('web-quick-open')
    // 前面为验证多网站菜单显式启用了百度，这里恢复为只启用 Bing。
    await tools.getByLabel('启用百度').uncheck()
    await tools.getByRole('button', { name: '识图引擎', exact: true }).click()
    await expect(tools.getByText('Bing 识图', { exact: true }).locator('input')).toBeChecked()
    await expect(tools.getByText('Google Lens', { exact: true }).locator('input')).not.toBeChecked()
    await tools.getByRole('button', { name: '保存设置' }).click()
    // 使用纯色合成图片和本地响应替身，网络探测不上传桌面或用户图片。
    const image = await tools.evaluate(() => {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 32
      const context = canvas.getContext('2d')!
      context.fillStyle = '#059669'
      context.fillRect(0, 0, 32, 32)
      return canvas.toDataURL()
    })
    await app.evaluate(({ net }) => {
      net.request = () => {
        const { EventEmitter } = process.mainModule!.require('node:events'),
          request = new EventEmitter()
        request.setHeader = () => {}
        request.abort = () => {}
        request.end = (body) => {
          ;(globalThis as any).__imageForm = body.toString().includes('name="imageBin"')
          queueMicrotask(() =>
            request.emit(
              'redirect',
              302,
              'GET',
              'https://www.bing.com/images/search?insightsToken=synthetic'
            )
          )
        }
        return request
      }
    })
    await main.evaluate(
      async ({ plugin, image }) =>
        window.tabdo.launch({
          path: plugin!.path,
          type: 'plugin',
          featureCode: 'web-search-image',
          param: { type: 'img', payload: image }
        }),
      { plugin, image }
    )
    await expect
      .poll(() => app.evaluate(() => (globalThis as any).__quickLinks))
      .toContain('https://www.bing.com/images/search?insightsToken=synthetic')
    expect(await app.evaluate(() => (globalThis as any).__imageForm)).toBe(true)
    await expect.poll(() => tools.isClosed()).toBe(true)
    await main.evaluate(
      async ({ plugin }) =>
        window.tabdo.launch({
          path: plugin!.path,
          type: 'plugin',
          featureCode: 'web-search-text',
          param: { type: 'over', payload: 'matched & 中文' }
        }),
      { plugin }
    )
    await expect
      .poll(() => app.evaluate(() => (globalThis as any).__quickLinks))
      .toContain('https://www.bing.com/search?q=matched%20%26%20%E4%B8%AD%E6%96%87')
    // 捕获本测试创建的纯色窗口，验证一体化自动感知框选、GIF 格式切换、无倒计时启动与预览裁剪导出。
    const fixtureInfo = await app.evaluate(
      async ({ BrowserWindow, dialog, shell, app }, directory) => {
        shell.showItemInFolder = (file) => {
          ;(globalThis as any).__recordRevealed = file
        }
        const fixture = new BrowserWindow({
          x: 120,
          y: 120,
          width: 640,
          height: 400,
          title: 'Recorder Synthetic Fixture',
          alwaysOnTop: true,
          webPreferences: { nodeIntegration: false }
        })
        await fixture.loadURL(
          'data:text/html,<title>Recorder Synthetic Fixture</title><body style="margin:0;background:%23059669;color:white;font:32px sans-serif">TabDo recorder fixture</body>'
        )
        dialog.showSaveDialog = async () => {
          throw new Error('Unexpected save dialog')
        }
        const cp = process.mainModule!.require('node:child_process'),
          originalSpawn = cp.spawn
        ;(globalThis as any).__recorderPids = []
        cp.spawn = (...args) => {
          const child = originalSpawn(...args)
          if (args[1]?.some((value) => String(value).includes('recorder-worker.cjs'))) {
            ;(globalThis as any).__recorderPids.push(child.pid)
            child.on('message', (message) => {
              if (message.type === 'ready') (globalThis as any).__recorderPids.push(message.pid)
            })
          }
          return child
        }
        const lmdb = process.mainModule!.require(
          app.getAppPath() + '/src/main/core/lmdb/lmdbInstance.ts'
        ).default
        const { getPluginDataPrefix } = process.mainModule!.require(
          app.getAppPath() + '/src/shared/pluginRuntimeNamespace.ts'
        )
        const docId = `${getPluginDataPrefix('system')}recorder-preferences`
        const existing = lmdb.get(docId)
        lmdb.put({
          _id: docId,
          ...(existing ? { _rev: existing._rev } : {}),
          value: {
            outputDirectory: directory,
            format: 'mp4',
            quality: 'standard'
          }
        })
        ;(globalThis as any).__recordFixture = fixture
        return fixture.getBounds()
      },
      temporary
    )
    const output = path.join(temporary, 'fixture-recording.gif')
    await main.evaluate(
      async ({ plugin }) =>
        window.tabdo.launch({ path: plugin!.path, type: 'plugin', featureCode: 'screen-recorder' }),
      { plugin }
    )
    await expect
      .poll(() =>
        app
          .context()
          .pages()
          .some((page) => page.url().includes('recorder-region.html'))
      )
      .toBe(true)
    const selection = app
      .context()
      .pages()
      .find((page) => page.url().includes('recorder-region.html'))!
    // 移动鼠标到测试窗口上，自动感知窗口并框选其边界。
    await selection.mouse.move(fixtureInfo.x + 80, fixtureInfo.y + 80)
    await expect(selection.locator('#target-label')).toContainText('Recorder Synthetic Fixture')
    await selection.mouse.click(fixtureInfo.x + 80, fixtureInfo.y + 80)
    await selection.getByRole('button', { name: 'GIF', exact: true }).click()
    await selection.getByRole('button', { name: '高清', exact: true }).click()
    await selection
      .getByRole('button', { name: '开始录制', exact: true })
      .click()
      .catch((error) => {
        if (!selection.isClosed()) throw error
      })
    // 无倒计时，直接进入独立控制条。
    expect(
      app
        .context()
        .pages()
        .some((page) => page.url().includes('recorder-countdown.html'))
    ).toBe(false)
    await expect
      .poll(() =>
        app
          .context()
          .pages()
          .some((page) => page.url().includes('recorder-control.html'))
      )
      .toBe(true)
    const control = app
      .context()
      .pages()
      .find((page) => page.url().includes('recorder-control.html'))!
    const controlId = await app.evaluate(
      ({ BrowserWindow }) =>
        BrowserWindow.getAllWindows().find((window) =>
          window.webContents.getURL().includes('recorder-control.html')
        )!.id
    )
    const controlIdentity = await readWindowIdentity(app, controlId, 'screen-recorder')
    expect(controlIdentity.iconMatchesFeature).toBe(true)
    expect(controlIdentity.skipTaskbar).toBe(false)
    if (process.platform === 'win32')
      expect(controlIdentity.nativeIcons.some((icon) => icon.sent && icon.present)).toBe(true)
    await expect(control.locator('#status')).toHaveText(/00:0[2-9]/, { timeout: 20000 })
    const workerPids = await app.evaluate(() => (globalThis as any).__recorderPids)
    expect(workerPids).toHaveLength(2)
    await control.getByRole('button', { name: '停止', exact: true }).click()
    await expect.poll(() => control.isClosed(), { timeout: 20000 }).toBe(true)
    // 停止后自动打开“制作GIF”预览窗口，保存后产出有效 GIF89a 文件。
    await expect
      .poll(
        () =>
          app
            .context()
            .pages()
            .some((page) => page.url().includes('recorder-preview.html')),
        { timeout: 20000 }
      )
      .toBe(true)
    const preview = app
      .context()
      .pages()
      .find((page) => page.url().includes('recorder-preview.html'))!
    await expect(preview.locator('#window-title')).toHaveText('制作GIF')
    await preview.screenshot({ path: testInfo.outputPath('recorder-preview-gif.png') })
    await preview.getByRole('button', { name: '保存到输出目录', exact: true }).click()
    await expect
      .poll(
        async () => (await fs.readdir(temporary)).filter((file) => file.endsWith('.gif')).length,
        {
          timeout: 60000
        }
      )
      .toBe(1)
    const recordings = (await fs.readdir(temporary)).filter(
      (file) => file.startsWith('录屏助手_') && file.endsWith('.gif')
    )
    expect(recordings).toHaveLength(1)
    await fs.rename(path.join(temporary, recordings[0]), output)
    const bytes = await fs.readFile(output)
    expect(bytes.length).toBeGreaterThan(500)
    expect(['GIF89a', 'GIF87a']).toContain(bytes.subarray(0, 6).toString('ascii'))
    await preview.getByRole('button', { name: '关闭', exact: true }).click()
    await expect.poll(() => preview.isClosed(), { timeout: 10000 }).toBe(true)
    await expect
      .poll(() =>
        app.evaluate(
          (_electron, pids) =>
            pids.some((pid) => {
              try {
                process.kill(pid, 0)
                return true
              } catch {
                return false
              }
            }),
          workerPids
        )
      )
      .toBe(false)
    await app.evaluate(() => {
      ;(globalThis as any).__recordFixture.destroy()
    })
    // 重新进入直接显示一体选区，按 Esc 取消不启动工作进程。
    await main.evaluate(
      async ({ plugin }) =>
        window.tabdo.launch({ path: plugin!.path, type: 'plugin', featureCode: 'screen-recorder' }),
      { plugin }
    )
    await expect
      .poll(() =>
        app
          .context()
          .pages()
          .some((page) => page.url().includes('recorder-region.html'))
      )
      .toBe(true)
    const secondSelection = app
      .context()
      .pages()
      .find((page) => page.url().includes('recorder-region.html'))!
    await secondSelection.keyboard.press('Escape').catch((error) => {
      if (!secondSelection.isClosed()) throw error
    })
    await expect.poll(() => secondSelection.isClosed()).toBe(true)
    expect(await app.evaluate(() => (globalThis as any).__recorderPids)).toHaveLength(2)
  } finally {
    await fs.writeFile(testInfo.outputPath('recorder-web.log'), logs.join(''))
    await app.close()
    await fs.rm(temporary, { recursive: true, force: true })
  }
})
