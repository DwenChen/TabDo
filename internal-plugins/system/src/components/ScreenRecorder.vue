<script setup>
import { onMounted, ref } from 'vue'
const props = defineProps({ action: { type: Object, default: () => ({}) } })
const message = ref('')

const DEFAULT_PREFERENCES = {
  systemAudio: false,
  microphone: false,
  cursor: true,
  clicks: true,
  keys: true,
  format: 'mp4',
  quality: 'standard',
  clickColor: '#ff6464',
  rightColor: '#6464ff',
  clickStyle: 'circle',
  clickEmoji: '😎',
  rightEmoji: '🤣',
  keyStyle: 'default',
  keyPosition: 'bottom'
}

/**
 * 读取并归一化持久化录屏偏好，确保旧配置升级后保留原有选项并补齐格式字段。
 * @returns {object} 归一化后的录屏偏好快照。
 */
function loadPreferences() {
  const stored = window.tabdo.dbStorage.getItem('recorder-preferences')
  const merged = {
    ...DEFAULT_PREFERENCES,
    ...(stored && typeof stored === 'object' ? stored : {})
  }
  if (merged.keyStyle === 'light') merged.keyStyle = 'apple-wireless'
  if (merged.format !== 'gif') merged.format = 'mp4'
  if (merged.quality !== 'high') merged.quality = 'standard'
  delete merged.countdown
  return merged
}

/**
 * 停止当前正在运行的录屏并等待收尾或弹出预览窗口。
 * @returns {Promise<void>} 停止流程结束后的 Promise。
 */
async function stop() {
  await window.toolsLifecycle.runTask(async () => {
    await window.tabdo.hideMainWindow()
    await window.toolsRecorder.stop()
  }, 60000)
}

/**
 * 立即进入一体化屏幕/窗口/区域选择覆盖层，并在返回后回写用户调整的设置。
 * @returns {Promise<void>} 选择确认、录制启动或取消完成后的 Promise。
 */
async function launchUnifiedPicker() {
  const preferences = loadPreferences()
  const request = {
    ...preferences,
    id: crypto.randomUUID(),
    mode: 'auto',
    source: '',
    theme: matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
    primaryColor: getComputedStyle(document.body).getPropertyValue('--primary-color').trim()
  }
  try {
    await window.toolsLifecycle.runTask(async (task) => {
      await window.tabdo.hideMainWindow()
      try {
        const result = await window.toolsRecorder.start(request, task.signal)
        // 无论开始录制还是取消，均持久化用户在工具栏或设置面板中修改的最新偏好。
        if (result?.preferences && typeof result.preferences === 'object') {
          window.tabdo.dbStorage.setItem('recorder-preferences', {
            ...preferences,
            ...result.preferences
          })
        }
        return result
      } catch (error) {
        const text = error instanceof Error ? error.message : String(error)
        message.value = text
        window.tabdo.showNotification?.(`录屏：${text}`)
        return { failed: true }
      }
    }, 300000)
  } catch (error) {
    const text = error instanceof Error ? error.message : String(error)
    message.value = text
    window.tabdo.showNotification?.(`录屏：${text}`)
  }
}

onMounted(async () => {
  if (props.action.code === 'screen-recorder-stop') {
    await stop()
    return
  }
  await launchUnifiedPicker()
})
</script>
<template>
  <main v-if="message" class="recorder-error" role="status">{{ message }}</main>
</template>
<style scoped>
.recorder-error {
  padding: 12px 16px;
  font: var(--tool-font);
  color: var(--text-primary);
  background: var(--bg-app);
}
</style>
