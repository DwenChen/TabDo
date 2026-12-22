export interface CaptureRectangle {
  x: number
  y: number
  width: number
  height: number
}

/**
 * 在工作区内选择不覆盖录制区域的控制条位置，优先贴近区域下方，其次上方和侧面。
 * @param capture 录制区域的全局 DIP 坐标。
 * @param areas 可用显示器工作区，首项为录制所在显示器。
 * @param size 控制条的客户区大小。
 * @returns 控制条坐标；无可避让位置时停靠工作区边缘并依赖系统排除捕获。
 */
export function placeRecorderControl(
  capture: CaptureRectangle,
  areas: CaptureRectangle[],
  size: { width: number; height: number }
): CaptureRectangle {
  const gap = 12
  /**
   * 检查控制条与录区是否占用同一像素区域。
   * @param a 第一个矩形。
   * @param b 第二个矩形。
   * @returns 两矩形是否重叠。
   */
  const overlaps = (a: CaptureRectangle, b: CaptureRectangle): boolean =>
    a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y
  for (const area of areas) {
    /**
     * 把横坐标限制在当前工作区内。
     * @param x 候选横坐标。
     * @returns 工作区内的横坐标。
     */
    const clampX = (x: number): number =>
      Math.max(area.x, Math.min(x, area.x + area.width - size.width))
    /**
     * 把纵坐标限制在当前工作区内。
     * @param y 候选纵坐标。
     * @returns 工作区内的纵坐标。
     */
    const clampY = (y: number): number =>
      Math.max(area.y, Math.min(y, area.y + area.height - size.height))
    const positions = [
      {
        x: clampX(capture.x + (capture.width - size.width) / 2),
        y: capture.y + capture.height + gap
      },
      { x: clampX(capture.x + (capture.width - size.width) / 2), y: capture.y - size.height - gap },
      { x: capture.x + capture.width + gap, y: clampY(capture.y) },
      { x: capture.x - size.width - gap, y: clampY(capture.y) },
      { x: area.x + area.width - size.width - gap, y: area.y + gap },
      { x: area.x + gap, y: area.y + gap }
    ]
    for (const position of positions) {
      const rectangle = { x: Math.round(position.x), y: Math.round(position.y), ...size }
      if (
        rectangle.x >= area.x &&
        rectangle.y >= area.y &&
        rectangle.x + size.width <= area.x + area.width &&
        rectangle.y + size.height <= area.y + area.height &&
        !overlaps(rectangle, capture)
      )
        return rectangle
    }
  }
  const area = areas[0]
  return {
    x: Math.round(area.x + Math.max(0, area.width - size.width - gap)),
    y: Math.round(area.y + gap),
    ...size
  }
}

export type RecorderFormat = 'mp4' | 'gif'
export type RecorderQuality = 'standard' | 'high'

export interface RecorderTrimRange {
  start: number
  end: number
  duration: number
  trimmed: boolean
}

export interface RecorderExportPlan {
  copyDirect: boolean
  args: string[]
  trim: RecorderTrimRange
}

/**
 * 将预览时间轴上的起止秒数约束到有效视频范围内并确保最小片段长度。
 * @param start 用户拖动的起点秒数。
 * @param end 用户拖动的终点秒数。
 * @param total 视频总时长（秒）。
 * @returns 经过边界与最小长度约束的裁剪区间。
 */
export function clampTrimRange(start: number, end: number, total: number): RecorderTrimRange {
  const safeTotal = Number.isFinite(total) && total > 0 ? total : 0
  if (safeTotal <= 0) return { start: 0, end: 0, duration: 0, trimmed: false }
  const minClip = Math.min(0.2, safeTotal)
  let safeStart = Number.isFinite(start) ? Math.max(0, Math.min(safeTotal, start)) : 0
  let safeEnd = Number.isFinite(end) ? Math.max(0, Math.min(safeTotal, end)) : safeTotal
  if (safeEnd - safeStart < minClip) {
    if (safeStart + minClip <= safeTotal) safeEnd = safeStart + minClip
    else {
      safeEnd = safeTotal
      safeStart = Math.max(0, safeTotal - minClip)
    }
  }
  const trimmed = safeStart > 0.05 || safeTotal - safeEnd > 0.05
  return {
    start: safeStart,
    end: safeEnd,
    duration: Math.max(0.01, safeEnd - safeStart),
    trimmed
  }
}

/**
 * 将秒数格式化为两位分秒字符串（`MM:SS`）。
 * @param seconds 非负秒数。
 * @returns 适合时间条显示的 `MM:SS` 文本。
 */
export function formatRecorderTime(seconds: number): string {
  const safe = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

/**
 * 为录屏预览导出构造受控的 FFmpeg 参数（MP4 未裁剪时直接无损复制）。
 * @param params 导出配置、输入输出路径及探测到的源媒体信息。
 * @returns 是否可直接发布原文件以及对应的 FFmpeg 参数列表。
 */
export function buildRecorderExportPlan(params: {
  format: RecorderFormat
  quality: RecorderQuality
  inputPath: string
  outputPath: string
  width: number
  height: number
  duration: number
  hasAudio: boolean
  trimStart: number
  trimEnd: number
}): RecorderExportPlan {
  const format: RecorderFormat = params.format === 'gif' ? 'gif' : 'mp4'
  const quality: RecorderQuality = params.quality === 'high' ? 'high' : 'standard'
  const trim = clampTrimRange(params.trimStart, params.trimEnd, params.duration)
  if (format === 'mp4' && !trim.trimmed) {
    return { copyDirect: true, args: [], trim }
  }
  const seekArgs = trim.start > 0.01 ? ['-ss', trim.start.toFixed(3)] : []
  const durationArgs = trim.trimmed ? ['-t', trim.duration.toFixed(3)] : []
  if (format === 'gif') {
    const fps = quality === 'high' ? 15 : 10
    const maxWidth = Math.max(
      2,
      Math.min(
        Number.isFinite(params.width) && params.width > 0 ? Math.round(params.width) : 720,
        quality === 'high' ? 1080 : 720
      )
    )
    // 与视频批处理共用 Lanczos 调色板管线，避免 GIF 出现明显色带。
    return {
      copyDirect: false,
      trim,
      args: [
        ...seekArgs,
        '-i',
        params.inputPath,
        ...durationArgs,
        '-filter_complex',
        `fps=${fps},scale=${maxWidth}:-1:flags=lanczos,split[a][b];[a]palettegen[c];[b][c]paletteuse`,
        '-loop',
        '0',
        params.outputPath
      ]
    }
  }
  // 裁剪 MP4 时采用帧精确重编码并写入 faststart，保障拖动与快速起播。
  return {
    copyDirect: false,
    trim,
    args: [
      ...seekArgs,
      '-i',
      params.inputPath,
      ...durationArgs,
      '-c:v',
      'libx264',
      '-preset',
      'veryfast',
      '-crf',
      quality === 'high' ? '18' : '22',
      '-pix_fmt',
      'yuv420p',
      ...(params.hasAudio ? ['-c:a', 'aac', '-b:a', '128k'] : ['-an']),
      '-movflags',
      '+faststart',
      params.outputPath
    ]
  }
}
