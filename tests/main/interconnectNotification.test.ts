import { describe, expect, it, vi } from 'vitest'

vi.mock('electron', () => {
  class MockBrowserWindow {
    isDestroyed = (): boolean => false
    isVisible = (): boolean => false
    webContents = {
      isDestroyed: (): boolean => false,
      isLoadingMainFrame: (): boolean => false,
      id: 1,
      send: vi.fn(),
      on: vi.fn(),
      setWindowOpenHandler: vi.fn()
    }
    setBounds = vi.fn()
    setAlwaysOnTop = vi.fn()
    setMenuBarVisibility = vi.fn()
    loadURL = vi.fn()
    showInactive = vi.fn()
    close = vi.fn()
    on = vi.fn()
  }
  return {
    BrowserWindow: MockBrowserWindow,
    screen: {
      getPrimaryDisplay: () => ({
        workArea: { x: 0, y: 0, width: 1920, height: 1040 }
      })
    }
  }
})

vi.mock('../../resources/interconnect-progress-preload.cjs?asset', () => ({
  default: 'mock-preload.cjs'
}))

vi.mock('../../src/main/core/toolsWindowIdentity', () => ({
  applyToolsWindowIdentity: vi.fn(),
  getToolsWindowIcon: () => ({
    isEmpty: () => true
  })
}))

import {
  buildNotificationActionLabel,
  computeNotificationPosition,
  resolveNotificationTarget
} from '../../src/main/core/interconnect/notificationWindow'

describe('互联通知弹窗定位与动作引导', () => {
  it('默认停靠在主显示器工作区右下角', () => {
    const position = computeNotificationPosition({ x: 0, y: 0, width: 1920, height: 1040 }, null)
    expect(position).toEqual({
      x: 1920 - 356 - 18,
      y: 1040 - 126 - 18
    })
  })

  it('传输进度窗在右下角可见时自动堆叠在其上方', () => {
    const progressBounds = {
      x: 1920 - 460 - 18,
      y: 1040 - 430 - 18,
      width: 460,
      height: 430
    }
    const position = computeNotificationPosition(
      { x: 0, y: 0, width: 1920, height: 1040 },
      progressBounds
    )
    expect(position).toEqual({
      x: 1920 - 356 - 18,
      y: progressBounds.y - 126 - 10
    })
  })

  it('屏幕高度不足以在进度窗上方堆叠时改为靠左侧排列', () => {
    const progressBounds = {
      x: 1920 - 460 - 18,
      y: 80,
      width: 460,
      height: 430
    }
    const position = computeNotificationPosition(
      { x: 0, y: 0, width: 1920, height: 540 },
      progressBounds
    )
    expect(position).toEqual({
      x: progressBounds.x - 356 - 10,
      y: 540 - 126 - 18
    })
  })

  it('进度窗不在右下角区域时不避让', () => {
    const progressBounds = { x: 40, y: 40, width: 460, height: 430 }
    const position = computeNotificationPosition(
      { x: 0, y: 0, width: 1920, height: 1040 },
      progressBounds
    )
    expect(position).toEqual({
      x: 1920 - 356 - 18,
      y: 1040 - 126 - 18
    })
  })

  it('根据目标页面生成清晰的操作提示', () => {
    expect(buildNotificationActionLabel('settings')).toBe('点击前往「设置 → 互联服务」')
    expect(buildNotificationActionLabel('panel')).toBe('点击打开「互联传输」窗口')
  })

  it('根据通知语义或显式参数选择点击后打开设置页或传输面板', () => {
    expect(resolveNotificationTarget('互联服务', '手机 请求配对，请在“设置 → 互联服务”确认')).toBe(
      'settings'
    )
    expect(resolveNotificationTarget('互联传输', '互联服务未启动，请先在设置中启用')).toBe(
      'settings'
    )
    expect(resolveNotificationTarget('互联传输', '没有已配对的在线设备')).toBe('settings')
    // 正常接收文件已不再弹窗（由进度窗展示完成态），面板路由用例改用发送类通知语义。
    expect(resolveNotificationTarget('互联传输', '已发送 photo.png')).toBe('panel')
    expect(resolveNotificationTarget('互联传输失败', '等待接收方连接超时')).toBe('panel')
    expect(resolveNotificationTarget('互联服务', '任意内容', 'panel')).toBe('panel')
  })
})
