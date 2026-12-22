const player = document.getElementById('player')
const windowTitle = document.getElementById('window-title')
const timeline = document.getElementById('timeline')
const maskLeft = document.getElementById('mask-left')
const maskRight = document.getElementById('mask-right')
const rangeEl = document.getElementById('range')
const handleStart = document.getElementById('handle-start')
const handleEnd = document.getElementById('handle-end')
const playhead = document.getElementById('playhead')
const playBtn = document.getElementById('play-btn')
const playIcon = document.getElementById('play-icon')
const timeCurrent = document.getElementById('time-current')
const timeTotal = document.getElementById('time-total')
const toast = document.getElementById('toast')
const btnReveal = document.getElementById('btn-reveal')
const btnSave = document.getElementById('btn-save')
const btnCopy = document.getElementById('btn-copy')

let duration = 0
let trimStart = 0
let trimEnd = 0
let format = 'mp4'
let quality = 'standard'
let dragging = null
let exporting = false
let toastTimer = null

/**
 * 将秒数格式化为 `MM:SS`。
 * @param {number} seconds 非负秒数。
 * @returns {string} 两位分秒文本。
 */
function formatTime(seconds) {
  const safe = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0
  return `${String(Math.floor(safe / 60)).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`
}

/**
 * 在预览画布底部展示短暂状态提示。
 * @param {string} text 提示文案。
 * @returns {void} 无返回值。
 */
function showToast(text) {
  clearTimeout(toastTimer)
  toast.textContent = text
  toast.hidden = false
  toastTimer = setTimeout(() => {
    toast.hidden = true
  }, 2400)
}

/**
 * 更新播放/暂停图标形态。
 * @returns {void} 无返回值。
 */
function renderPlayButton() {
  playIcon.innerHTML = player.paused
    ? '<path d="M7 4.5v15L19 12z" />'
    : '<rect x="6.5" y="4.5" width="4" height="15" rx="1"/><rect x="13.5" y="4.5" width="4" height="15" rx="1"/>'
}

/**
 * 同步裁剪手柄、遮罩、播放游标与时间文本。
 * @returns {void} 无返回值。
 */
function renderTimeline() {
  const total = duration > 0 ? duration : 1
  const leftPct = Math.max(0, Math.min(100, (trimStart / total) * 100))
  const rightPct = Math.max(leftPct, Math.min(100, (trimEnd / total) * 100))
  const current = Math.max(trimStart, Math.min(trimEnd, player.currentTime || 0))
  maskLeft.style.left = '0%'
  maskLeft.style.width = `${leftPct}%`
  maskRight.style.left = `${rightPct}%`
  maskRight.style.width = `${100 - rightPct}%`
  rangeEl.style.left = `${leftPct}%`
  rangeEl.style.width = `${Math.max(0, rightPct - leftPct)}%`
  handleStart.style.left = `calc(${leftPct}% - 10px)`
  handleEnd.style.left = `calc(${rightPct}% - 2px)`
  // 将播放游标映射在左右手柄内侧，避免 00:00 或片尾遮挡手柄上的竖线纹理。
  const trackWidth = timeline.clientWidth || 1
  const minHeadPx = (leftPct / 100) * trackWidth + 6
  const maxHeadPx = Math.max(minHeadPx, (rightPct / 100) * trackWidth - 6)
  const headPx =
    minHeadPx +
    (Math.max(0, current - trimStart) / Math.max(0.01, trimEnd - trimStart)) *
      (maxHeadPx - minHeadPx)
  playhead.style.left = `${headPx}px`
  handleStart.setAttribute('aria-valuemin', '0')
  handleStart.setAttribute('aria-valuemax', trimEnd.toFixed(2))
  handleStart.setAttribute('aria-valuenow', trimStart.toFixed(2))
  handleEnd.setAttribute('aria-valuemin', trimStart.toFixed(2))
  handleEnd.setAttribute('aria-valuemax', duration.toFixed(2))
  handleEnd.setAttribute('aria-valuenow', trimEnd.toFixed(2))
  timeCurrent.textContent = formatTime(current - trimStart)
  timeTotal.textContent = formatTime(Math.max(0, trimEnd - trimStart))
}

/**
 * 将指针横坐标转换为时间轴秒数。
 * @param {number} clientX 指针客户区横坐标。
 * @returns {number} 约束在视频总时长内的秒数。
 */
function timeAtClientX(clientX) {
  const rect = timeline.getBoundingClientRect()
  const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)))
  return ratio * duration
}

/**
 * 在裁剪区间内切换播放/暂停；若已到末尾则从起点重播。
 * @returns {void} 无返回值。
 */
function togglePlay() {
  if (!duration) return
  if (player.paused) {
    if (player.currentTime < trimStart || player.currentTime >= trimEnd - 0.04) {
      player.currentTime = trimStart
    }
    void player.play().catch(() => {})
  } else {
    player.pause()
  }
}

/**
 * 执行导出请求（保存、定位或复制）并控制按钮防重入状态。
 * @param {'save'|'reveal'|'copy'} action 目标导出动作。
 * @returns {Promise<void>} 导出结束后的 Promise。
 */
async function runExport(action) {
  if (exporting || !duration) return
  exporting = true
  for (const button of [btnReveal, btnSave, btnCopy]) button.disabled = true
  showToast(format === 'gif' ? '正在生成 GIF…' : '正在导出…')
  try {
    const result = await window.recorder.previewExport({
      action,
      trimStart,
      trimEnd,
      format,
      quality
    })
    if (result?.ok) {
      showToast(
        action === 'copy'
          ? '已复制到剪贴板'
          : action === 'reveal'
            ? '已打开文件所在位置'
            : result.reused
              ? '已保存'
              : '保存成功'
      )
    }
  } catch (error) {
    showToast(error?.message || '导出失败')
  } finally {
    exporting = false
    for (const button of [btnReveal, btnSave, btnCopy]) button.disabled = false
  }
}

/**
 * 响应指针拖动裁剪起止点或播放游标。
 * @param {PointerEvent} event 指针移动事件。
 * @returns {void} 无返回值。
 */
function onDragMove(event) {
  if (!dragging || !duration) return
  const value = timeAtClientX(event.clientX)
  const minClip = Math.min(0.2, duration)
  if (dragging === 'start') {
    trimStart = Math.max(0, Math.min(trimEnd - minClip, value))
    player.currentTime = trimStart
  } else if (dragging === 'end') {
    trimEnd = Math.min(duration, Math.max(trimStart + minClip, value))
    player.currentTime = trimEnd
  } else {
    player.currentTime = Math.max(trimStart, Math.min(trimEnd, value))
  }
  renderTimeline()
}

timeline.addEventListener('pointerdown', (event) => {
  if (!duration) return
  player.pause()
  if (event.target === handleStart) dragging = 'start'
  else if (event.target === handleEnd) dragging = 'end'
  else if (event.target === playhead) dragging = 'head'
  else {
    dragging = 'head'
    player.currentTime = Math.max(trimStart, Math.min(trimEnd, timeAtClientX(event.clientX)))
    renderTimeline()
  }
  timeline.setPointerCapture(event.pointerId)
  handleStart.classList.toggle('active', dragging === 'start')
  handleEnd.classList.toggle('active', dragging === 'end')
})
timeline.addEventListener('pointermove', onDragMove)
timeline.addEventListener('pointerup', () => {
  dragging = null
  handleStart.classList.remove('active')
  handleEnd.classList.remove('active')
})
timeline.addEventListener('pointercancel', () => {
  dragging = null
  handleStart.classList.remove('active')
  handleEnd.classList.remove('active')
})

playBtn.addEventListener('click', togglePlay)
window.addEventListener('resize', renderTimeline)
player.addEventListener('click', togglePlay)
player.addEventListener('play', renderPlayButton)
player.addEventListener('pause', renderPlayButton)
player.addEventListener('loadedmetadata', () => {
  if (Number.isFinite(player.duration) && player.duration > 0) {
    duration = player.duration
    trimStart = 0
    trimEnd = duration
  }
  renderTimeline()
})
player.addEventListener('timeupdate', () => {
  if (!player.paused && duration > 0 && player.currentTime >= trimEnd) {
    player.pause()
    player.currentTime = trimStart
  }
  renderTimeline()
})

btnReveal.addEventListener('click', () => void runExport('reveal'))
btnSave.addEventListener('click', () => void runExport('save'))
btnCopy.addEventListener('click', () => void runExport('copy'))
document
  .getElementById('btn-min')
  .addEventListener('click', () => window.recorder.previewWindow('minimize'))
document
  .getElementById('btn-max')
  .addEventListener('click', () => window.recorder.previewWindow('maximize'))
document
  .getElementById('btn-close')
  .addEventListener('click', () => window.recorder.previewWindow('close'))

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    window.recorder.previewWindow('close')
  } else if (event.key === ' ') {
    event.preventDefault()
    togglePlay()
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    if (!duration) return
    event.preventDefault()
    const step = event.shiftKey ? 1 : 0.1
    const delta = event.key === 'ArrowLeft' ? -step : step
    player.currentTime = Math.max(trimStart, Math.min(trimEnd, player.currentTime + delta))
    renderTimeline()
  } else if (event.key === 'Enter') {
    void runExport('save')
  }
})

window.recorder.onPreview((options) => {
  format = options.format === 'gif' ? 'gif' : 'mp4'
  quality = options.quality === 'high' ? 'high' : 'standard'
  const title = options.title || (format === 'gif' ? '制作GIF' : '制作MP4')
  document.title = title
  windowTitle.textContent = title
  const style = document.documentElement.style
  if (options.theme === 'light') {
    style.colorScheme = 'light'
    style.setProperty('--bg', '#f5f7f6')
    style.setProperty('--canvas', '#e9eeeb')
    style.setProperty('--track', '#d8e0db')
    style.setProperty('--range', 'rgba(5, 150, 105, 0.2)')
    style.setProperty('--mask', 'rgba(20, 30, 25, 0.25)')
    style.setProperty('--text', '#1c2420')
    style.setProperty('--muted', '#617068')
    style.setProperty('--accent', '#059669')
    style.setProperty('--accent-strong', '#059669')
    style.setProperty('--grip', '#ffffff')
    style.setProperty('--hover', 'rgba(0, 0, 0, 0.06)')
  } else if (/^#[\da-f]{3,8}$/i.test(options.primaryColor || '')) {
    style.setProperty('--accent-strong', options.primaryColor)
  }
  duration = Number(options.duration) || 0
  trimStart = 0
  trimEnd = duration
  if (options.videoUrl) player.src = options.videoUrl
  renderPlayButton()
  renderTimeline()
})
