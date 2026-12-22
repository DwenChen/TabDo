const selection = document.getElementById('selection')
const toolbar = document.getElementById('toolbar')
const sizes = document.getElementById('sizes')
const targetLabel = document.getElementById('target-label')
const targetSize = document.getElementById('target-size')
const regionInputs = document.getElementById('region-inputs')
const reselectButton = document.getElementById('reselect')
const hint = document.getElementById('hint')
const startButton = document.getElementById('start')
const widthInput = document.getElementById('width')
const heightInput = document.getElementById('height')
const settingsBtn = document.getElementById('settings-btn')
const settingsPanel = document.getElementById('settings-panel')
const storageSelect = document.getElementById('storage-select')
const qualitySelect = document.getElementById('quality-select')
const colorPickerBox = document.getElementById('color-picker-box')
const colorInput = document.getElementById('color-input')
const colorHex = document.getElementById('color-hex')
const emojiPickerBox = document.getElementById('emoji-picker-box')
const emojiGrid = document.getElementById('emoji-grid')
const emojiCustom = document.getElementById('emoji-custom')

const KEYBOARD_STYLES = [
  ['default', '简约键帽'],
  ['apple-wireless', '苹果键盘'],
  ['claymorphism', '立体键帽'],
  ['mechanical', '机械键盘'],
  ['rgb', 'RGB 键盘']
]
const KEY_POSITIONS = [
  ['left-top', '左上'],
  ['top', '上'],
  ['right-top', '右上'],
  ['left', '左'],
  ['center', '中'],
  ['right', '右'],
  ['left-bottom', '左下'],
  ['bottom', '下'],
  ['right-bottom', '右下']
]
const EMOJIS =
  '😎 🤣 😀 😁 😂 🥰 😍 🤔 😅 😆 😋 😜 😝 🤩 🥳 😺 🐱 🐶 🐰 🐼 🐻 🐸 🐵 🌈 ⭐ 🌟 ✨ 🎉 🎈 ❤️ 💚 💙 💜 🔥 💡 📌 🚀 🎯 👍 👆 👇 👉 👏 🙌 🤝 ✌️ 👌 👋'.split(
    ' '
  )

let windowsList = []
let storageLocations = []
let state = {
  kind: 'screen',
  hwnd: null,
  name: '整个屏幕',
  rect: { x: 0, y: 0, width: innerWidth, height: innerHeight },
  locked: false
}
let preferences = {
  systemAudio: false,
  microphone: false,
  cursor: true,
  clicks: true,
  keys: true,
  format: 'mp4',
  quality: 'standard',
  outputDirectory: '',
  clickStyle: 'circle',
  clickColor: '#ff6464',
  rightColor: '#6464ff',
  clickEmoji: '😎',
  rightEmoji: '🤣',
  keyStyle: 'default',
  keyPosition: 'bottom'
}
let drag = null
let audioPending = 0
let hoverFrozen = false
let lastPointer = { x: Math.round(innerWidth / 2), y: Math.round(innerHeight / 2) }
let settingsOpen = false
let colorTarget = ''
let emojiTarget = ''
const audioVersions = { systemAudio: 0, microphone: 0 }

/**
 * 将矩形约束在当前显示器边界内，保证尺寸不小于 16×16。
 * @param {object} value 待约束矩形。
 * @returns {object} 合法 DIP 矩形。
 */
function bounded(value) {
  const width = Math.max(16, Math.min(innerWidth, Math.round(value.width)))
  const height = Math.max(16, Math.min(innerHeight, Math.round(value.height)))
  return {
    x: Math.max(0, Math.min(innerWidth - width, Math.round(value.x))),
    y: Math.max(0, Math.min(innerHeight - height, Math.round(value.y))),
    width,
    height
  }
}

/**
 * 在按真实 Z 序排列的窗口列表中命中光标下最靠前的可见窗口，否则回退为整个屏幕。
 * @param {number} x 显示器相对横坐标。
 * @param {number} y 显示器相对纵坐标。
 * @returns {object} 感知到的屏幕或窗口目标。
 */
function detectTargetAt(x, y) {
  const hit = windowsList.find(
    (entry) =>
      x >= entry.x && x <= entry.x + entry.width && y >= entry.y && y <= entry.y + entry.height
  )
  if (hit) {
    return {
      kind: 'window',
      hwnd: hit.hwnd,
      name: hit.name || '窗口',
      rect: bounded(hit)
    }
  }
  return {
    kind: 'screen',
    hwnd: null,
    name: '整个屏幕',
    rect: { x: 0, y: 0, width: innerWidth, height: innerHeight }
  }
}

/**
 * 同步开始按钮可用状态。
 * @returns {void} 无返回值。
 */
function syncStartButton() {
  startButton.disabled = !state.rect || audioPending > 0
}

/**
 * 实时向宿主同步最新偏好快照，确保用户即使取消也能保留刚才的设置修改。
 * @returns {void} 无返回值。
 */
function syncPreferences() {
  window.recorder.savePreferences({ ...preferences })
}

/**
 * 将工具栏及设置按钮刷新为当前偏好状态。
 * @returns {void} 无返回值。
 */
function renderPreferences() {
  for (const key of ['systemAudio', 'microphone', 'cursor', 'clicks', 'keys']) {
    document.getElementById(key).checked = Boolean(preferences[key])
  }
  for (const button of document.querySelectorAll('[data-format]')) {
    button.setAttribute('aria-pressed', String(button.dataset.format === preferences.format))
  }
  for (const button of document.querySelectorAll('[data-quality]')) {
    button.setAttribute('aria-pressed', String(button.dataset.quality === preferences.quality))
  }
  qualitySelect.value = preferences.quality
  const circleSelected = preferences.clickStyle !== 'emoji'
  const cardCircle = document.getElementById('card-circle')
  const cardEmoji = document.getElementById('card-emoji')
  cardCircle.classList.toggle('selected', circleSelected)
  cardCircle.setAttribute('aria-checked', String(circleSelected))
  cardEmoji.classList.toggle('selected', !circleSelected)
  cardEmoji.setAttribute('aria-checked', String(!circleSelected))
  document.getElementById('left-color-btn').style.backgroundColor = preferences.clickColor
  document.getElementById('right-color-btn').style.backgroundColor = preferences.rightColor
  document.getElementById('left-emoji-btn').textContent = preferences.clickEmoji
  document.getElementById('right-emoji-btn').textContent = preferences.rightEmoji
  for (const button of document.querySelectorAll('#keyboard-list [role="radio"]')) {
    const active = button.dataset.style === preferences.keyStyle
    button.classList.toggle('selected', active)
    button.setAttribute('aria-checked', String(active))
  }
  for (const button of document.querySelectorAll('#position-grid [role="radio"]')) {
    button.setAttribute('aria-checked', String(button.dataset.pos === preferences.keyPosition))
  }
  renderStorageOptions()
}

/**
 * 渲染系统目录和自定义路径下拉框。
 * @returns {void} 无返回值。
 */
function renderStorageOptions() {
  storageSelect.innerHTML = ''
  let matched = false
  for (const loc of storageLocations) {
    const option = document.createElement('option')
    option.value = loc.path
    option.textContent = loc.label
    if (preferences.outputDirectory && preferences.outputDirectory === loc.path) {
      option.selected = true
      matched = true
    }
    storageSelect.appendChild(option)
  }
  if (!matched && preferences.outputDirectory) {
    const custom = document.createElement('option')
    custom.value = preferences.outputDirectory
    custom.textContent = preferences.outputDirectory
    custom.selected = true
    storageSelect.appendChild(custom)
  } else if (!matched && storageLocations[0]) {
    storageSelect.value = storageLocations[0].path
  }
  const choose = document.createElement('option')
  choose.value = '__choose__'
  choose.textContent = '选择文件夹…'
  storageSelect.appendChild(choose)
}

/**
 * 将设置面板定位在工具栏上方或可见边缘，避免被视口裁切。
 * @returns {void} 无返回值。
 */
function positionSettingsPanel() {
  if (!settingsOpen) return
  const barRect = toolbar.getBoundingClientRect()
  const panelWidth = settingsPanel.offsetWidth || 344
  const spaceAbove = Math.max(0, barRect.top - 70)
  const spaceBelow = Math.max(0, innerHeight - barRect.bottom - 24)
  const useAbove = spaceAbove >= 260 || spaceAbove >= spaceBelow
  const maxHeight = Math.max(220, Math.min(500, useAbove ? spaceAbove : spaceBelow))
  settingsPanel.style.maxHeight = `${maxHeight}px`
  const panelHeight = Math.min(settingsPanel.scrollHeight + 2, maxHeight)
  const left = Math.max(10, Math.min(innerWidth - panelWidth - 10, barRect.right - panelWidth))
  const top = useAbove
    ? Math.max(58, barRect.top - panelHeight - 10)
    : Math.max(58, Math.min(innerHeight - panelHeight - 10, barRect.bottom + 10))
  Object.assign(settingsPanel.style, { left: left + 'px', top: top + 'px' })
}

/**
 * 切换设置面板显示并同步失焦锁定，防止交互期间误取消选区。
 * @param {boolean} open 是否展开设置面板。
 * @returns {void} 无返回值。
 */
function setSettingsOpen(open) {
  settingsOpen = Boolean(open)
  settingsPanel.hidden = !settingsOpen
  hint.hidden = settingsOpen
  settingsBtn.setAttribute('aria-expanded', String(settingsOpen))
  if (!settingsOpen) {
    colorTarget = ''
    emojiTarget = ''
    colorPickerBox.hidden = true
    emojiPickerBox.hidden = true
  }
  window.recorder.setBlurLock(settingsOpen)
  positionSettingsPanel()
}

/**
 * 渲染当前框选框、尺寸标签、顶部提示与工具栏位置。
 * @returns {void} 无返回值。
 */
function render() {
  const rect = bounded(state.rect)
  state.rect = rect
  const isRegion = state.kind === 'region'
  selection.hidden = false
  sizes.hidden = false
  selection.classList.toggle('mode-region', isRegion)
  selection.classList.toggle('is-locked', state.locked)
  Object.assign(selection.style, {
    left: rect.x + 'px',
    top: rect.y + 'px',
    width: rect.width + 'px',
    height: rect.height + 'px'
  })
  regionInputs.hidden = !isRegion
  targetSize.hidden = isRegion
  reselectButton.hidden = !state.locked
  if (isRegion) {
    targetLabel.textContent = '自定义区域'
    if (document.activeElement !== widthInput) widthInput.value = rect.width
    if (document.activeElement !== heightInput) heightInput.value = rect.height
    hint.textContent = '拖动调整区域或按 Enter 开始 · Esc 取消'
  } else if (state.kind === 'window') {
    targetLabel.textContent = state.name
    targetSize.textContent = `${rect.width} × ${rect.height}`
    hint.textContent = state.locked
      ? `已选中窗口「${state.name}」· 拖动可自定区域 · Enter 开始`
      : '点击锁定当前窗口，拖动可自定区域 · Enter 直接开始 · Esc 取消'
  } else {
    targetLabel.textContent = '整个屏幕'
    targetSize.textContent = `${rect.width} × ${rect.height}`
    hint.textContent = state.locked
      ? '已选中整个屏幕 · 拖动可自定区域 · Enter 开始'
      : '移动鼠标感知窗口，点击锁定全屏，拖动自定区域 · Esc 取消'
  }
  // 将标签定位到框选框左上角上方，贴顶时自动收入框内避免被提示条遮挡。
  Object.assign(sizes.style, {
    left:
      Math.max(
        8,
        Math.min(rect.x + (state.kind === 'screen' ? 12 : 0), innerWidth - sizes.offsetWidth - 8)
      ) + 'px',
    top: (rect.y >= 46 ? rect.y - 34 : state.kind === 'screen' ? 54 : rect.y + 8) + 'px'
  })
  const barWidth = toolbar.offsetWidth
  const barHeight = toolbar.offsetHeight
  if (state.kind === 'screen') {
    Object.assign(toolbar.style, {
      left: Math.max(10, Math.round((innerWidth - barWidth) / 2)) + 'px',
      top: Math.max(10, innerHeight - barHeight - 24) + 'px'
    })
  } else {
    const below = rect.y + rect.height + 14
    const top =
      below + barHeight <= innerHeight - 10
        ? below
        : rect.y - barHeight - 14 >= 10
          ? rect.y - barHeight - 14
          : Math.max(10, innerHeight - barHeight - 24)
    Object.assign(toolbar.style, {
      left:
        Math.max(
          10,
          Math.min(innerWidth - barWidth - 10, rect.x + Math.round((rect.width - barWidth) / 2))
        ) + 'px',
      top: top + 'px'
    })
  }
  positionSettingsPanel()
  syncStartButton()
}

/**
 * 提交当前选中的窗口、全屏或区域，并附带全部最新偏好。
 * @returns {void} 无返回值。
 */
function confirm() {
  if (startButton.disabled || !state.rect) return
  window.recorder.select({
    kind: state.kind,
    hwnd: state.kind === 'window' ? state.hwnd : undefined,
    ...state.rect,
    preferences: { ...preferences }
  })
}

/**
 * 在交互工具栏和设置面板之间悬停时冻结窗口感知，防止滑过下方窗口时目标跳变。
 * @returns {void} 无返回值。
 */
for (const panel of [toolbar, sizes, settingsPanel]) {
  panel.addEventListener('pointerenter', () => {
    hoverFrozen = true
  })
  panel.addEventListener('pointerleave', () => {
    hoverFrozen = false
  })
}

document.addEventListener('pointerdown', (event) => {
  if (event.button !== 0 || event.target.closest('#toolbar, #sizes, #settings-panel')) return
  event.preventDefault()
  const edge = event.target.dataset.edge
  if (state.kind === 'region' && (edge || event.target.closest('#selection'))) {
    drag = {
      startX: event.clientX,
      startY: event.clientY,
      moved: true,
      edge: edge || 'move',
      originRect: { ...state.rect }
    }
  } else {
    drag = {
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
      edge: 'pending',
      originRect: null
    }
  }
  document.body.setPointerCapture(event.pointerId)
})

document.addEventListener('pointermove', (event) => {
  lastPointer = { x: event.clientX, y: event.clientY }
  if (!drag) {
    if (!state.locked && !hoverFrozen && !settingsOpen) {
      const detected = detectTargetAt(event.clientX, event.clientY)
      if (
        detected.kind !== state.kind ||
        detected.hwnd !== state.hwnd ||
        detected.rect.x !== state.rect.x ||
        detected.rect.y !== state.rect.y ||
        detected.rect.width !== state.rect.width ||
        detected.rect.height !== state.rect.height
      ) {
        state = { ...detected, locked: false }
        render()
      }
    }
    return
  }
  const dx = event.clientX - drag.startX
  const dy = event.clientY - drag.startY
  if (drag.edge === 'pending') {
    if (Math.hypot(dx, dy) < 5) return
    drag.moved = true
    drag.edge = 'draw'
    state = {
      kind: 'region',
      hwnd: null,
      name: '自定义区域',
      rect: bounded({
        x: drag.startX,
        y: drag.startY,
        width: Math.max(16, Math.abs(dx)),
        height: Math.max(16, Math.abs(dy))
      }),
      locked: true
    }
  }
  if (drag.edge === 'draw') {
    state.rect = bounded({
      x: Math.min(drag.startX, event.clientX),
      y: Math.min(drag.startY, event.clientY),
      width: Math.abs(dx),
      height: Math.abs(dy)
    })
  } else if (drag.edge === 'move' && drag.originRect) {
    state.rect = bounded({
      ...drag.originRect,
      x: drag.originRect.x + dx,
      y: drag.originRect.y + dy
    })
  } else if (drag.originRect) {
    const src = drag.originRect
    const left = drag.edge.includes('w')
      ? Math.max(0, Math.min(src.x + src.width - 16, src.x + dx))
      : src.x
    const top = drag.edge.includes('n')
      ? Math.max(0, Math.min(src.y + src.height - 16, src.y + dy))
      : src.y
    const right = drag.edge.includes('e')
      ? Math.max(src.x + 16, Math.min(innerWidth, src.x + src.width + dx))
      : src.x + src.width
    const bottom = drag.edge.includes('s')
      ? Math.max(src.y + 16, Math.min(innerHeight, src.y + src.height + dy))
      : src.y + src.height
    state.rect = bounded({ x: left, y: top, width: right - left, height: bottom - top })
  }
  render()
})

document.addEventListener('pointerup', (event) => {
  if (!drag) return
  const finished = drag
  drag = null
  if (finished.edge === 'pending' && !finished.moved) {
    // 单击无拖动：锁定当前自动感知的窗口或全屏，方便继续调参后点击开始。
    const detected = detectTargetAt(event.clientX, event.clientY)
    state = { ...detected, locked: true }
    render()
  }
})

document.addEventListener('pointercancel', () => {
  drag = null
})

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (!colorPickerBox.hidden) {
      colorPickerBox.hidden = true
      colorTarget = ''
    } else if (!emojiPickerBox.hidden) {
      emojiPickerBox.hidden = true
      emojiTarget = ''
    } else if (settingsOpen) {
      setSettingsOpen(false)
    } else {
      window.recorder.select(null)
    }
    return
  }
  if (event.target.matches('input, select')) {
    if (event.key === 'Enter' && event.target.matches('input')) {
      event.preventDefault()
      event.target.blur()
    }
    return
  }
  if (event.key === 'Enter') {
    confirm()
  } else if (
    state.kind === 'region' &&
    ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)
  ) {
    event.preventDefault()
    state.rect.x += event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0
    state.rect.y += event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0
    render()
  }
})

reselectButton.addEventListener('click', () => {
  state = { ...detectTargetAt(innerWidth / 2, innerHeight / 2), locked: false }
  render()
})
widthInput.addEventListener('change', () => {
  if (state.kind !== 'region') return
  state.rect.width = Number(widthInput.value) || state.rect.width
  render()
})
heightInput.addEventListener('change', () => {
  if (state.kind !== 'region') return
  state.rect.height = Number(heightInput.value) || state.rect.height
  render()
})
startButton.addEventListener('click', confirm)
document.getElementById('cancel').addEventListener('click', () => window.recorder.select(null))
settingsBtn.addEventListener('click', () => setSettingsOpen(!settingsOpen))
document.getElementById('settings-close').addEventListener('click', () => setSettingsOpen(false))

for (const button of document.querySelectorAll('[data-format]')) {
  button.addEventListener('click', () => {
    preferences.format = button.dataset.format === 'gif' ? 'gif' : 'mp4'
    renderPreferences()
    syncPreferences()
  })
}
for (const button of document.querySelectorAll('[data-quality]')) {
  button.addEventListener('click', () => {
    preferences.quality = button.dataset.quality === 'high' ? 'high' : 'standard'
    renderPreferences()
    syncPreferences()
  })
}
qualitySelect.addEventListener('change', () => {
  preferences.quality = qualitySelect.value === 'high' ? 'high' : 'standard'
  renderPreferences()
  syncPreferences()
})
storageSelect.addEventListener('change', async () => {
  if (storageSelect.value === '__choose__') {
    const picked = await window.recorder.chooseDirectory()
    if (picked) {
      preferences.outputDirectory = picked
      syncPreferences()
    }
    renderStorageOptions()
    return
  }
  preferences.outputDirectory = storageSelect.value
  syncPreferences()
})

/**
 * 切换鼠标点击高亮或表情卡片样式并即时同步。
 * @param {'circle'|'emoji'} style 鼠标点击样式。
 * @returns {void} 无返回值。
 */
function setClickStyle(style) {
  preferences.clickStyle = style
  renderPreferences()
  syncPreferences()
}
document.getElementById('card-circle').addEventListener('click', () => setClickStyle('circle'))
document.getElementById('card-emoji').addEventListener('click', () => setClickStyle('emoji'))

/**
 * 打开左右键颜色编辑区。
 * @param {'clickColor'|'rightColor'} key 偏好字段名。
 * @returns {void} 无返回值。
 */
function openColorPicker(key) {
  colorTarget = key
  emojiTarget = ''
  emojiPickerBox.hidden = true
  colorPickerBox.hidden = false
  colorInput.value = /^#[\da-f]{6}$/i.test(preferences[key]) ? preferences[key] : '#ff6464'
  colorHex.value = colorInput.value
  positionSettingsPanel()
}
document.getElementById('left-color-btn').addEventListener('click', (event) => {
  event.stopPropagation()
  openColorPicker('clickColor')
})
document.getElementById('right-color-btn').addEventListener('click', (event) => {
  event.stopPropagation()
  openColorPicker('rightColor')
})
document.getElementById('color-close').addEventListener('click', () => {
  colorTarget = ''
  colorPickerBox.hidden = true
  positionSettingsPanel()
})
colorInput.addEventListener('input', () => {
  if (!colorTarget) return
  preferences[colorTarget] = colorInput.value
  colorHex.value = colorInput.value
  renderPreferences()
  syncPreferences()
})
colorHex.addEventListener('change', () => {
  if (!colorTarget || !/^#[\da-f]{6}$/i.test(colorHex.value)) return
  preferences[colorTarget] = colorHex.value
  colorInput.value = colorHex.value
  renderPreferences()
  syncPreferences()
})
document.getElementById('pick-screen-btn').addEventListener('click', async () => {
  if (!colorTarget) return
  const picked = await window.recorder.pickColor()
  if (picked) {
    preferences[colorTarget] = picked
    colorInput.value = picked
    colorHex.value = picked
    renderPreferences()
    syncPreferences()
  }
})
document.getElementById('reset-color').addEventListener('click', (event) => {
  event.stopPropagation()
  preferences.clickColor = '#ff6464'
  preferences.rightColor = '#6464ff'
  renderPreferences()
  syncPreferences()
})

/**
 * 打开左右键 Emoji 编辑区。
 * @param {'clickEmoji'|'rightEmoji'} key 偏好字段名。
 * @returns {void} 无返回值。
 */
function openEmojiPicker(key) {
  emojiTarget = key
  colorTarget = ''
  colorPickerBox.hidden = true
  emojiPickerBox.hidden = false
  emojiCustom.value = preferences[key] || ''
  positionSettingsPanel()
}
document.getElementById('left-emoji-btn').addEventListener('click', (event) => {
  event.stopPropagation()
  openEmojiPicker('clickEmoji')
})
document.getElementById('right-emoji-btn').addEventListener('click', (event) => {
  event.stopPropagation()
  openEmojiPicker('rightEmoji')
})
document.getElementById('emoji-close').addEventListener('click', () => {
  emojiTarget = ''
  emojiPickerBox.hidden = true
  positionSettingsPanel()
})
emojiCustom.addEventListener('change', () => {
  if (!emojiTarget || !emojiCustom.value.trim()) return
  preferences[emojiTarget] = emojiCustom.value.trim().slice(0, 16)
  renderPreferences()
  syncPreferences()
})
document.getElementById('reset-emoji').addEventListener('click', (event) => {
  event.stopPropagation()
  preferences.clickEmoji = '😎'
  preferences.rightEmoji = '🤣'
  renderPreferences()
  syncPreferences()
})

for (const emoji of EMOJIS) {
  const button = document.createElement('button')
  button.type = 'button'
  button.textContent = emoji
  button.addEventListener('click', () => {
    if (!emojiTarget) return
    preferences[emojiTarget] = emoji
    emojiCustom.value = emoji
    emojiPickerBox.hidden = true
    emojiTarget = ''
    renderPreferences()
    syncPreferences()
    positionSettingsPanel()
  })
  emojiGrid.appendChild(button)
}

const keyboardList = document.getElementById('keyboard-list')
for (const [key, label] of KEYBOARD_STYLES) {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'keyboard-card'
  button.dataset.style = key
  button.setAttribute('role', 'radio')
  button.setAttribute('aria-label', label)
  button.innerHTML = `<span class="keyboard-preview keyboard-${key}"><kbd>Shift</kbd><kbd>A</kbd></span><span>${label}</span>`
  button.addEventListener('click', () => {
    preferences.keyStyle = key
    renderPreferences()
    syncPreferences()
  })
  keyboardList.appendChild(button)
}

const positionGrid = document.getElementById('position-grid')
for (const [key, label] of KEY_POSITIONS) {
  const button = document.createElement('button')
  button.type = 'button'
  button.dataset.pos = key
  button.setAttribute('role', 'radio')
  button.textContent = label
  button.addEventListener('click', () => {
    preferences.keyPosition = key
    renderPreferences()
    syncPreferences()
  })
  positionGrid.appendChild(button)
}

/**
 * 勾选声音开关时只枚举设备状态，不创建真实采集流。
 * @param {Event} event 复选框变更事件。
 * @returns {Promise<void>} 枚举检查结束后的 Promise。
 */
async function checkAudio(event) {
  const key = event.target.id
  const request = ++audioVersions[key]
  const error = document.getElementById('audio-error')
  if (!event.target.checked) {
    preferences[key] = false
    error.hidden = true
    syncPreferences()
    return
  }
  audioPending++
  syncStartButton()
  try {
    const devices = await navigator.mediaDevices.enumerateDevices()
    if (request !== audioVersions[key]) return
    const available = devices.some(
      (device) => device.kind === (key === 'systemAudio' ? 'audiooutput' : 'audioinput')
    )
    event.target.checked = available
    preferences[key] = available
    error.hidden = available
    error.textContent = available
      ? ''
      : key === 'systemAudio'
        ? '未检测到可用扬声器'
        : '麦克风未连接或未被识别'
    syncPreferences()
  } catch (failure) {
    if (request === audioVersions[key]) {
      event.target.checked = false
      preferences[key] = false
      error.hidden = false
      error.textContent = failure.message
    }
  } finally {
    audioPending--
    syncStartButton()
  }
}

document.getElementById('systemAudio').addEventListener('change', checkAudio)
document.getElementById('microphone').addEventListener('change', checkAudio)
for (const key of ['cursor', 'clicks', 'keys']) {
  document.getElementById(key).addEventListener('change', (event) => {
    preferences[key] = event.target.checked
    syncPreferences()
  })
}

window.recorder.onRegion(({ options, windows, cursor, locations }) => {
  windowsList = Array.isArray(windows) ? windows : []
  storageLocations = Array.isArray(locations) ? locations : []
  preferences = {
    ...preferences,
    ...(options || {}),
    format: options?.format === 'gif' ? 'gif' : 'mp4',
    quality: options?.quality === 'high' ? 'high' : 'standard'
  }
  const style = document.documentElement.style
  if (/^#[\da-f]{3,8}$/i.test(options?.primaryColor || '')) {
    style.setProperty('--primary', options.primaryColor)
  }
  if (options?.theme === 'dark') {
    style.colorScheme = 'dark'
    style.setProperty('--surface', '#222724')
    style.setProperty('--elevated', '#2a302d')
    style.setProperty('--hover', '#323a35')
    style.setProperty('--text', '#e9f0eb')
    style.setProperty('--secondary', '#a6b4ab')
    style.setProperty('--border', '#434f48')
    style.setProperty('--primary-soft', 'rgba(52, 211, 153, 0.16)')
  }
  const startPoint = cursor || { x: innerWidth / 2, y: innerHeight / 2 }
  lastPointer = startPoint
  state = { ...detectTargetAt(startPoint.x, startPoint.y), locked: false }
  renderPreferences()
  render()
})

window.recorder.onWindows?.((windows) => {
  windowsList = Array.isArray(windows) ? windows : []
  // 窗口列表并行到达后立即刷新当前悬停目标，避免用户等待枚举才看到覆盖层。
  if (!state.locked && !hoverFrozen && !settingsOpen && !drag) {
    state = { ...detectTargetAt(lastPointer.x, lastPointer.y), locked: false }
    render()
  }
})

renderPreferences()
render()
