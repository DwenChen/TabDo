import { describe, it, expect } from 'vitest'
import {
  buildRecorderExportPlan,
  clampTrimRange,
  formatRecorderTime,
  placeRecorderControl
} from '../../src/shared/recorderLayout'

const size = { width: 300, height: 66 }

describe('recording control placement', () => {
  it('places the bar below a region with a clear gap', () => {
    const area = { x: 0, y: 0, width: 1920, height: 1040 },
      capture = { x: 200, y: 200, width: 640, height: 400 }
    const result = placeRecorderControl(capture, [area], size)
    expect(result.y).toBeGreaterThanOrEqual(capture.y + capture.height + 8)
    expect(result.x).toBeGreaterThanOrEqual(area.x)
    expect(result.x + result.width).toBeLessThanOrEqual(area.width)
  })
  it('uses the upper edge when the region reaches the work area bottom', () => {
    const capture = { x: 200, y: 500, width: 640, height: 530 }
    const result = placeRecorderControl(capture, [{ x: 0, y: 0, width: 1920, height: 1040 }], size)
    expect(result.y + result.height).toBeLessThanOrEqual(capture.y - 8)
  })
  it('supports monitors to the left of the primary display and a second free display', () => {
    const capture = { x: -1920, y: 0, width: 1920, height: 1080 },
      areas = [
        { x: -1920, y: 0, width: 1920, height: 1040 },
        { x: 0, y: 0, width: 1920, height: 1040 }
      ]
    const result = placeRecorderControl(capture, areas, size)
    expect(result.x).toBeGreaterThanOrEqual(0)
    expect(result.x + result.width).toBeLessThanOrEqual(1920)
  })
  it('uses a stable work area corner when full screen leaves no free rectangle', () => {
    const area = { x: 0, y: 0, width: 1920, height: 1040 }
    const result = placeRecorderControl({ ...area, height: 1080 }, [area], size)
    expect(result.x).toBeGreaterThan(1500)
    expect(result.y).toBeLessThan(30)
    expect(result.width).toBe(300)
  })
})

describe('recorder preview trim and export helpers', () => {
  it('formats durations as MM:SS', () => {
    expect(formatRecorderTime(0)).toBe('00:00')
    expect(formatRecorderTime(1.9)).toBe('00:01')
    expect(formatRecorderTime(65.2)).toBe('01:05')
  })

  it('clamps trim ranges and enforces minimum clip length', () => {
    expect(clampTrimRange(0, 10, 10).trimmed).toBe(false)
    expect(clampTrimRange(1, 5, 10)).toEqual({
      start: 1,
      end: 5,
      duration: 4,
      trimmed: true
    })
    const tiny = clampTrimRange(4.95, 5, 5)
    expect(tiny.end).toBe(5)
    expect(tiny.start).toBeCloseTo(4.8, 3)
  })

  it('copies untrimmed MP4 directly and transcodes trimmed MP4 with faststart', () => {
    const direct = buildRecorderExportPlan({
      format: 'mp4',
      quality: 'standard',
      inputPath: 'in.mp4',
      outputPath: 'out.mp4',
      width: 1920,
      height: 1080,
      duration: 5,
      hasAudio: true,
      trimStart: 0,
      trimEnd: 5
    })
    expect(direct.copyDirect).toBe(true)

    const cut = buildRecorderExportPlan({
      format: 'mp4',
      quality: 'high',
      inputPath: 'in.mp4',
      outputPath: 'out.mp4',
      width: 1920,
      height: 1080,
      duration: 5,
      hasAudio: false,
      trimStart: 1,
      trimEnd: 3.5
    })
    expect(cut.copyDirect).toBe(false)
    expect(cut.args).toContain('-ss')
    expect(cut.args).toContain('-t')
    expect(cut.args).toContain('18')
    expect(cut.args).toContain('-an')
    expect(cut.args).toContain('+faststart')
  })

  it('builds Lanczos palette GIF plans without upscaling beyond source width', () => {
    const standard = buildRecorderExportPlan({
      format: 'gif',
      quality: 'standard',
      inputPath: 'in.mp4',
      outputPath: 'out.gif',
      width: 640,
      height: 360,
      duration: 4,
      hasAudio: true,
      trimStart: 0.5,
      trimEnd: 2.5
    })
    expect(standard.copyDirect).toBe(false)
    expect(standard.args.join(' ')).toContain('fps=10,scale=640:-1:flags=lanczos')

    const high = buildRecorderExportPlan({
      format: 'gif',
      quality: 'high',
      inputPath: 'in.mp4',
      outputPath: 'out.gif',
      width: 1920,
      height: 1080,
      duration: 4,
      hasAudio: false,
      trimStart: 0,
      trimEnd: 4
    })
    expect(high.args.join(' ')).toContain('fps=15,scale=1080:-1:flags=lanczos')
  })
})
