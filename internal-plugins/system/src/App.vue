<script setup>
import { defineAsyncComponent, onMounted, onUnmounted, ref } from 'vue'

// 按功能码组织懒加载函数，首帧可直接按 URL 参数并行预取目标组件而不实例化其余工具。
const loadClipboard = () => import('./ClipboardApp.vue')
const loadProviderTools = () => import('./components/ProviderTools.vue')
const loadCallAi = () => import('./components/CallAi.vue')
const loadFileRenamer = () => import('./components/FileRenamer.vue')
const loadBreakFolder = () => import('./components/BreakFolder.vue')
const loadFileLocksmith = () => import('./components/FileLocksmith.vue')
const loadQrScanner = () => import('./components/QrScanner.vue')
const loadFloatingLauncher = () => import('./components/FloatingLauncher.vue')
const loadLocalSearch = () => import('./components/LocalSearch.vue')
const loadScreenRecorder = () => import('./components/ScreenRecorder.vue')
const loadPresentationRecorder = () => import('./components/PresentationRecorder.vue')
const loadWebQuickOpen = () => import('./components/WebQuickOpen.vue')
const loadMediaBatch = () => import('./components/MediaBatch.vue')

const FEATURE_LOADERS = {
  clipboard: loadClipboard,
  'call-ai': loadCallAi,
  recognize: loadProviderTools,
  'latex-recognize': loadProviderTools,
  'file-renamer': loadFileRenamer,
  'folder-break': loadBreakFolder,
  'file-locksmith': loadFileLocksmith,
  'qrcode-scan': loadQrScanner,
  'image-annotate': loadFloatingLauncher,
  'float-content': loadFloatingLauncher,
  'floating-relay': loadFloatingLauncher,
  'sticky-note': loadFloatingLauncher,
  'local-search': loadLocalSearch,
  'presentation-recorder': loadPresentationRecorder,
  'presentation-editor': loadPresentationRecorder,
  'screen-recorder': loadScreenRecorder,
  'screen-recorder-stop': loadScreenRecorder,
  'image-batch': loadMediaBatch,
  'image-batch-folder': loadMediaBatch,
  'image-manual-crop': loadMediaBatch,
  'image-merge': loadMediaBatch,
  'video-batch': loadMediaBatch,
  'web-quick-open': loadWebQuickOpen,
  'web-search-text': loadWebQuickOpen,
  'web-search-image': loadWebQuickOpen
}

// 与宿主 dom-ready 及进入事件并行拉取目标子组件块，缩短首屏白屏等待。
const initialCode = new URLSearchParams(location.search).get('code')
if (initialCode && Object.hasOwn(FEATURE_LOADERS, initialCode)) {
  void FEATURE_LOADERS[initialCode]().catch(() => {})
}

// 先接收进入事件，再按指令加载正文；不创建未使用工具的实例，也不缓存已退出的视图。
const ClipboardApp = defineAsyncComponent(loadClipboard)
const ProviderTools = defineAsyncComponent(loadProviderTools)
const CallAi = defineAsyncComponent(loadCallAi)
const FileRenamer = defineAsyncComponent(loadFileRenamer)
const BreakFolder = defineAsyncComponent(loadBreakFolder)
const FileLocksmith = defineAsyncComponent(loadFileLocksmith)
const QrScanner = defineAsyncComponent(loadQrScanner)
const FloatingLauncher = defineAsyncComponent(loadFloatingLauncher)
const LocalSearch = defineAsyncComponent(loadLocalSearch)
const ScreenRecorder = defineAsyncComponent(loadScreenRecorder)
const PresentationRecorder = defineAsyncComponent(loadPresentationRecorder)
const WebQuickOpen = defineAsyncComponent(loadWebQuickOpen)
const MediaBatch = defineAsyncComponent(loadMediaBatch)

const action = ref(null)
const revision = ref(0)
/**
 * 根据宿主指令选择子组件，重入时销毁旧组件的界面资源。
 * @param next 本次指令与输入。
 * @returns 无返回值。
 */
function enter(next) {
  if (window.toolsLifecycle.signal.aborted) return
  action.value = next
  revision.value++
}
onMounted(() => window.tabdo.onPluginEnter(enter))
onUnmounted(() => window.tabdo.onPluginEnter(null))
</script>
<template>
  <ClipboardApp v-if="action?.code === 'clipboard'" :key="revision" />
  <CallAi v-else-if="action?.code === 'call-ai'" :action="action" />
  <ProviderTools
    v-else-if="['recognize', 'latex-recognize'].includes(action?.code)"
    :key="revision"
    :action="action"
  />
  <FileRenamer v-else-if="action?.code === 'file-renamer'" :key="revision" :action="action" />
  <BreakFolder v-else-if="action?.code === 'folder-break'" :key="revision" :action="action" />
  <FileLocksmith v-else-if="action?.code === 'file-locksmith'" :key="revision" :action="action" />
  <QrScanner v-else-if="action?.code === 'qrcode-scan'" :key="revision" :action="action" />
  <FloatingLauncher
    v-else-if="
      ['image-annotate', 'float-content', 'floating-relay', 'sticky-note'].includes(action?.code)
    "
    :key="revision"
    :action="action"
  />
  <LocalSearch v-else-if="action?.code === 'local-search'" :key="revision" :action="action" />
  <PresentationRecorder
    v-else-if="['presentation-recorder', 'presentation-editor'].includes(action?.code)"
    :key="revision"
    :action="action"
  />
  <ScreenRecorder
    v-else-if="['screen-recorder', 'screen-recorder-stop'].includes(action?.code)"
    :key="revision"
    :action="action"
  />
  <MediaBatch
    v-else-if="
      ['image-batch', 'image-batch-folder', 'image-manual-crop', 'image-merge'].includes(
        action?.code
      )
    "
    :key="revision"
    :action="action"
    media="image"
  />
  <MediaBatch
    v-else-if="action?.code === 'video-batch'"
    :key="revision"
    :action="action"
    media="video"
  />
  <WebQuickOpen
    v-else-if="['web-quick-open', 'web-search-text', 'web-search-image'].includes(action?.code)"
    :key="revision"
    :action="action"
  />
</template>
