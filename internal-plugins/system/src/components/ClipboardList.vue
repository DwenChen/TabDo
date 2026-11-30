<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import TextItem from './items/TextItem.vue'
import ImageItem from './items/ImageItem.vue'
import FileItem from './items/FileItem.vue'
import {
  clipboardItemPaths,
  clipboardItemTransferType,
  getClipboardTransferError
} from '@/utils/clipboardPayload'

const props = defineProps({
  items: { type: Array, required: true },
  loading: { type: Boolean, default: false },
  loadingMore: { type: Boolean, default: false },
  hasMore: { type: Boolean, default: true },
  activeIndex: { type: Number, default: -1 },
  selectedItems: { type: Set, default: () => new Set() },
  activeTab: { type: String, required: true },
  expandedItems: { type: Set, default: () => new Set() },
  needsExpand: { type: Object, default: () => ({}) }
})

const emit = defineEmits([
  'select',
  'dblclick',
  'contextmenu',
  'scroll',
  'toggle-expand',
  'delete-favorite',
  'toggle-selection',
  'reorder-favorite',
  'float-image',
  'float-text',
  'split-words',
  'relay',
  'transfer-error',
  'annotate-image',
  'edit',
  'interconnect',
  'favorite'
])

const listRef = ref(null)
/**
 * 拖出当前条目或整个选择集；文本交给系统文本拖放，图片使用宿主原生多文件拖放。
 * @param {DragEvent} event 用户开始拖动的事件。
 * @param {object} item 被拖动的条目。
 * @returns {void} 完成拖放载荷设置，不改动历史与系统剪贴板。
 */
function dragContent(event, item) {
  // 左侧整列仅供勾选，不能冒泡为条目的外部拖出操作。
  if (event.target.closest('.selection-area')) {
    event.preventDefault()
    return
  }
  const items = props.selectedItems.has(item)
    ? props.items.filter((entry) => props.selectedItems.has(entry))
    : [item]
  // 拒绝混合选择，避免过滤后只拖出其中一种内容却让用户误以为全部成功。
  const error = getClipboardTransferError(items.map(clipboardItemTransferType))
  if (error) {
    event.preventDefault()
    event.dataTransfer.effectAllowed = 'none'
    emit('transfer-error', error)
    return
  }
  if (item.type === 'text') {
    event.dataTransfer.effectAllowed = 'copy'
    event.dataTransfer.setData(
      'text/plain',
      items
        .filter((entry) => entry.type === 'text')
        .map((entry) => entry.content)
        .join('\n')
    )
    return
  }
  const paths = clipboardItemPaths(items)
  event.preventDefault()
  if (paths.length) window.tabdo.startDrag(paths)
}
const draggedIndex = ref(null)
const dropTargetIndex = ref(null)
const dropPosition = ref(null)
const canReorder = computed(() => props.activeTab === 'favorite' && props.items.length > 1)

let autoScrollFrame = null
let autoScrollDirection = 0
let favoriteKeySeed = 0
const favoriteKeys = new WeakMap()

/**
 * 为历史或收藏条目生成稳定渲染键。
 * @param item item 参数。
 * @param index index 参数。
 * @returns 处理结果；仅更新状态的操作无返回值。
 */
const getItemKey = (item, index) => {
  if (props.activeTab === 'favorite') {
    if (!favoriteKeys.has(item)) {
      favoriteKeys.set(item, `favorite-${favoriteKeySeed++}`)
    }
    return favoriteKeys.get(item)
  }
  return item.id ?? index
}

/**
 * 停止拖拽期间的自动滚动。
 * @returns 处理结果；仅更新状态的操作无返回值。
 */
const stopAutoScroll = () => {
  autoScrollDirection = 0
  if (autoScrollFrame !== null) {
    cancelAnimationFrame(autoScrollFrame)
    autoScrollFrame = null
  }
}

/**
 * 逐帧滚动列表以支持跨屏拖拽排序。
 * @returns 处理结果；仅更新状态的操作无返回值。
 */
const runAutoScroll = () => {
  if (!autoScrollDirection || !listRef.value) {
    autoScrollFrame = null
    return
  }

  listRef.value.scrollTop += autoScrollDirection * 10
  autoScrollFrame = requestAnimationFrame(runAutoScroll)
}

/**
 * 根据指针位置调整拖拽滚动方向。
 * @param clientY clientY 参数。
 * @returns 处理结果；仅更新状态的操作无返回值。
 */
const updateAutoScroll = (clientY) => {
  if (!listRef.value) return

  const rect = listRef.value.getBoundingClientRect()
  const threshold = Math.min(48, rect.height / 4)
  let nextDirection = 0

  if (clientY < rect.top + threshold) {
    nextDirection = -1
  } else if (clientY > rect.bottom - threshold) {
    nextDirection = 1
  }

  if (nextDirection === autoScrollDirection) return
  stopAutoScroll()
  autoScrollDirection = nextDirection

  if (autoScrollDirection) {
    autoScrollFrame = requestAnimationFrame(runAutoScroll)
  }
}

/**
 * 清理拖拽标记并停止自动滚动。
 * @returns 处理结果；仅更新状态的操作无返回值。
 */
const resetDragState = () => {
  draggedIndex.value = null
  dropTargetIndex.value = null
  dropPosition.value = null
  stopAutoScroll()
}

/**
 * 记录待排序的收藏并初始化拖拽载荷。
 * @param event event 参数。
 * @param index index 参数。
 * @returns 处理结果；仅更新状态的操作无返回值。
 */
const handleDragStart = (event, index) => {
  if (!canReorder.value) {
    event.preventDefault()
    return
  }

  draggedIndex.value = index
  event.dataTransfer.effectAllowed = 'move'
  event.dataTransfer.setData('text/plain', String(index))

  const itemElement = event.currentTarget.closest('.clipboard-item')
  if (itemElement) {
    event.dataTransfer.setDragImage(itemElement, 20, 20)
  }
}

/**
 * 根据悬停位置计算排序插入点。
 * @param event event 参数。
 * @param index index 参数。
 * @returns 处理结果；仅更新状态的操作无返回值。
 */
const handleDragOver = (event, index) => {
  if (draggedIndex.value === null) return

  event.preventDefault()
  event.dataTransfer.dropEffect = 'move'

  const rect = event.currentTarget.getBoundingClientRect()
  dropTargetIndex.value = index
  dropPosition.value = event.clientY < rect.top + rect.height / 2 ? 'before' : 'after'
}

/**
 * 更新拖拽悬停的自动滚动状态。
 * @param event event 参数。
 * @returns 处理结果；仅更新状态的操作无返回值。
 */
const handleListDragOver = (event) => {
  if (draggedIndex.value === null) return
  event.preventDefault()
  updateAutoScroll(event.clientY)
}

/**
 * 指针离开列表时停止自动滚动。
 * @param event event 参数。
 * @returns 处理结果；仅更新状态的操作无返回值。
 */
const handleListDragLeave = (event) => {
  if (!event.currentTarget.contains(event.relatedTarget)) {
    stopAutoScroll()
  }
}

/**
 * 使用方向键移动当前收藏的位置。
 * @param index index 参数。
 * @param offset offset 参数。
 * @returns 处理结果；仅更新状态的操作无返回值。
 */
const moveWithKeyboard = (index, offset) => {
  const toIndex = index + offset
  if (!canReorder.value || toIndex < 0 || toIndex >= props.items.length) return
  emit('reorder-favorite', { fromIndex: index, toIndex })
}

/**
 * 提交收藏拖拽排序并清理拖拽状态。
 * @param event event 参数。
 * @returns 处理结果；仅更新状态的操作无返回值。
 */
const handleDrop = (event) => {
  event.preventDefault()
  event.stopPropagation()

  const fromIndex = draggedIndex.value
  if (fromIndex === null || dropTargetIndex.value === null) {
    resetDragState()
    return
  }

  let toIndex = dropTargetIndex.value + (dropPosition.value === 'after' ? 1 : 0)
  if (fromIndex < toIndex) {
    toIndex--
  }
  toIndex = Math.max(0, Math.min(props.items.length - 1, toIndex))

  if (fromIndex !== toIndex) {
    emit('reorder-favorite', { fromIndex, toIndex })
  }

  resetDragState()
}

watch(() => props.activeTab, resetDragState)
onBeforeUnmount(resetDragState)
</script>

<template>
  <div
    ref="listRef"
    class="clipboard-list"
    role="listbox"
    aria-multiselectable="true"
    @scroll="emit('scroll', $event)"
    @dragover="handleListDragOver"
    @dragleave="handleListDragLeave"
    @drop="handleDrop"
  >
    <!-- 空状态 -->
    <div v-if="!loading && items.length === 0" class="empty-state">
      <div class="empty-icon">
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <rect
            x="8"
            y="2"
            width="8"
            height="4"
            rx="1"
            ry="1"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <line
            x1="9"
            y1="12"
            x2="15"
            y2="12"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
          />
          <line
            x1="9"
            y1="16"
            x2="13"
            y2="16"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
          />
        </svg>
      </div>
      <div class="empty-text">暂无剪贴板记录</div>
    </div>

    <!-- 列表项 -->
    <div
      v-for="(item, index) in items"
      :key="getItemKey(item, index)"
      class="clipboard-item"
      :data-content="item.type === 'text' ? item.content : undefined"
      :class="{
        selected: selectedItems.has(item),
        active: activeIndex === index,
        'is-sortable': canReorder,
        'is-dragging': draggedIndex === index,
        'drop-before': dropTargetIndex === index && dropPosition === 'before',
        'drop-after': dropTargetIndex === index && dropPosition === 'after'
      }"
      role="option"
      :aria-selected="selectedItems.has(item)"
      draggable="true"
      title="拖动条目到其他输入窗口；多选后可一起拖出"
      @dragstart="dragContent($event, item)"
      @click="emit('select', $event, index)"
      @dblclick="emit('dblclick', index)"
      @contextmenu="emit('contextmenu', $event, item, index)"
      @dragover="handleDragOver($event, index)"
      @drop="handleDrop"
    >
      <label
        class="selection-area"
        draggable="true"
        title="勾选条目"
        @click.stop
        @dblclick.stop
        @dragstart.prevent.stop
      >
        <input
          class="selection-checkbox"
          type="checkbox"
          :checked="selectedItems.has(item)"
          :aria-label="`选择第 ${index + 1} 条记录`"
          @click.stop="emit('toggle-selection', $event, index)"
          @dblclick.stop
          @keydown.space.stop
        />
      </label>
      <button
        v-if="canReorder"
        class="drag-handle"
        draggable="true"
        type="button"
        title="拖动排序"
        aria-label="拖动排序"
        @click.stop
        @dblclick.stop
        @dragstart.stop="handleDragStart($event, index)"
        @dragend.stop="resetDragState"
        @keydown.up.prevent.stop="moveWithKeyboard(index, -1)"
        @keydown.down.prevent.stop="moveWithKeyboard(index, 1)"
      >
        <svg viewBox="0 0 16 20" aria-hidden="true">
          <circle cx="5" cy="4" r="1.2" fill="currentColor" />
          <circle cx="11" cy="4" r="1.2" fill="currentColor" />
          <circle cx="5" cy="10" r="1.2" fill="currentColor" />
          <circle cx="11" cy="10" r="1.2" fill="currentColor" />
          <circle cx="5" cy="16" r="1.2" fill="currentColor" />
          <circle cx="11" cy="16" r="1.2" fill="currentColor" />
        </svg>
      </button>
      <TextItem
        v-if="item.type === 'text'"
        :item="item"
        :is-expanded="expandedItems.has(item.id)"
        :needs-expand="!!needsExpand[item.id]"
        :is-favorite-tab="activeTab === 'favorite'"
        @toggle-expand="emit('toggle-expand', item.id)"
        @delete-favorite="emit('delete-favorite', index)"
        @float-text="emit('float-text', item)"
        @split-words="emit('split-words', item)"
        @edit="emit('edit', item, index)"
        @interconnect="emit('interconnect', item)"
        @favorite="emit('favorite', item)"
      />
      <ImageItem
        v-else-if="item.type === 'image' || item.category === 'image'"
        :item="item"
        :is-favorite-tab="activeTab === 'favorite'"
        @delete-favorite="emit('delete-favorite', index)"
        @float-image="emit('float-image', item, $event)"
        @annotate-image="emit('annotate-image', item, $event)"
        @relay="emit('relay', item)"
        @interconnect="emit('interconnect', item)"
        @favorite="emit('favorite', item)"
      />
      <FileItem
        v-else-if="item.type === 'file'"
        :item="item"
        :is-expanded="expandedItems.has(item.id)"
        :is-favorite-tab="activeTab === 'favorite'"
        @toggle-expand="emit('toggle-expand', item.id)"
        @delete-favorite="emit('delete-favorite', index)"
        @relay="emit('relay', item)"
        @interconnect="emit('interconnect', item)"
        @favorite="emit('favorite', item)"
      />
    </div>

    <!-- 加载更多状态 -->
    <div v-if="loadingMore" class="loading-more">
      <div class="loading-more-spinner"></div>
      <span class="loading-more-text">加载更多...</span>
    </div>
  </div>
</template>

<style scoped>
.clipboard-list {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 3px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  background: var(--bg-surface);
}

.empty-icon {
  width: 48px;
  height: 48px;
  color: var(--text-tertiary);
  opacity: 0.3;
  margin-bottom: 16px;
}

.empty-icon svg {
  width: 100%;
  height: 100%;
}

.empty-text {
  color: var(--text-tertiary);
  font-size: 14px;
}

.clipboard-item {
  position: relative;
  padding-left: 40px;
  background: var(--bg-surface);
  border-bottom: 1px solid var(--border-color);
  cursor: pointer;
}

.clipboard-item.is-sortable {
  padding-left: 66px;
}

.clipboard-item.is-dragging {
  opacity: 0.4;
}

.clipboard-item.drop-before::before,
.clipboard-item.drop-after::after {
  content: '';
  position: absolute;
  left: 4px;
  right: 4px;
  height: 2px;
  background: var(--primary-color);
  z-index: 2;
  pointer-events: none;
}

.clipboard-item.drop-before::before {
  top: -1px;
}

.clipboard-item.drop-after::after {
  bottom: -1px;
}

.drag-handle {
  position: absolute;
  top: 50%;
  left: 40px;
  width: 24px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: translateY(-50%);
  padding: 0;
  color: var(--text-tertiary);
  background: transparent;
  border: 0;
  border-radius: 4px;
  cursor: grab;
  z-index: 1;
}

.drag-handle:hover {
  color: var(--primary-color);
  background: var(--bg-accent-light);
}

.drag-handle:active {
  cursor: grabbing;
}

.drag-handle:focus-visible {
  outline: 2px solid var(--primary-color);
  outline-offset: 1px;
}

.drag-handle svg {
  width: 16px;
  height: 20px;
}

.selection-area {
  position: absolute;
  inset: 0 auto 0 0;
  width: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  user-select: none;
  z-index: 2;
}

.selection-checkbox {
  width: 16px;
  height: 16px;
  margin: 0;
  accent-color: var(--primary-color);
  cursor: pointer;
}

.clipboard-item:hover {
  background: var(--bg-hover);
}

@media (prefers-color-scheme: dark) {
  .clipboard-item:hover {
    background: rgba(72, 72, 72, 0.72);
  }
}

.clipboard-item.selected {
  background: var(--bg-accent-light);
}

.clipboard-item.selected:hover {
  background: var(--bg-accent-light);
}

.clipboard-item.active {
  box-shadow: inset 0 0 0 2px var(--primary-color);
  border-radius: 5px;
}

.loading-more {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 20px;
  background: var(--bg-surface);
  border-bottom: 1px solid var(--border-color);
}

.loading-more-spinner {
  width: 20px;
  height: 20px;
  border: 2px solid var(--spinner-bg);
  border-top: 2px solid var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.loading-more-text {
  color: var(--text-secondary);
  font-size: 14px;
}
</style>
