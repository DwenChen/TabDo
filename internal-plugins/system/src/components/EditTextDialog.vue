<script setup>
import { computed, nextTick, onUnmounted, ref, watch } from 'vue'

const props = defineProps({
  show: { type: Boolean, default: false },
  item: { type: Object, default: null }
})

const emit = defineEmits(['confirm', 'cancel'])

const draft = ref('')
const dialogContentRef = ref(null)
const textareaRef = ref(null)
let focusableEls = []

const canSave = computed(() => draft.value.length > 0)

/**
 * 收集模态框内可聚焦的控件。
 * @returns {void} 无返回值。
 */
const updateFocusableEls = () => {
  const el = dialogContentRef.value
  if (!el) return
  focusableEls = Array.from(
    el.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
  )
}

/**
 * 将键盘焦点限制在当前编辑对话框内。
 * @param {KeyboardEvent} e 键盘事件。
 * @returns {void} 无返回值。
 */
const trapFocus = (e) => {
  if (focusableEls.length === 0) return
  const first = focusableEls[0]
  const last = focusableEls[focusableEls.length - 1]
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault()
    last.focus()
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault()
    first.focus()
  }
}

/**
 * 提交编辑后的非空文本。
 * @returns {void} 无返回值。
 */
const handleConfirm = () => {
  if (!canSave.value) return
  emit('confirm', draft.value)
}

/**
 * 处理对话框内快捷键，保留文本框回车换行，支持 Ctrl+Enter 提交与 Esc 取消。
 * @param {KeyboardEvent} e 键盘事件。
 * @returns {void} 无返回值。
 */
const handleKeydown = (e) => {
  if (e.key === 'Tab') {
    trapFocus(e)
    return
  }
  if (e.key === 'Escape') {
    e.preventDefault()
    emit('cancel')
    return
  }
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault()
    handleConfirm()
  }
}

watch(
  () => props.show,
  (visible) => {
    if (visible) {
      draft.value = typeof props.item?.content === 'string' ? props.item.content : ''
      window.addEventListener('keydown', handleKeydown)
      nextTick(() => {
        updateFocusableEls()
        const textarea = textareaRef.value
        if (textarea) {
          textarea.focus()
          textarea.setSelectionRange(draft.value.length, draft.value.length)
        }
      })
    } else {
      window.removeEventListener('keydown', handleKeydown)
      focusableEls = []
    }
  }
)

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div v-if="show" class="dialog-overlay" @click="emit('cancel')">
    <div
      ref="dialogContentRef"
      class="dialog-content"
      role="dialog"
      aria-modal="true"
      aria-label="编辑文本"
      @click.stop
    >
      <div class="dialog-header">
        <h3>编辑文本</h3>
        <button class="dialog-close" type="button" aria-label="关闭" @click="emit('cancel')">
          ✕
        </button>
      </div>
      <div class="dialog-body">
        <textarea
          ref="textareaRef"
          v-model="draft"
          class="edit-textarea"
          aria-label="文本内容"
          placeholder="请输入文本内容"
          rows="8"
          spellcheck="false"
        ></textarea>
        <div class="edit-meta">
          <span>{{ draft.length }} 字符</span>
          <span>Ctrl+Enter 保存 · Esc 取消</span>
        </div>
      </div>
      <div class="dialog-footer">
        <button class="btn-cancel" type="button" @click="emit('cancel')">取消</button>
        <button class="btn-confirm" type="button" :disabled="!canSave" @click="handleConfirm">
          保存
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dialog-overlay {
  position: fixed;
  inset: 0;
  background: var(--overlay-color);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3000;
}

.dialog-content {
  background: var(--bg-elevated);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  width: 92%;
  max-width: 560px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
}

.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 20px;
  border-bottom: 1px solid var(--border-color);
}

.dialog-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.dialog-close {
  background: none;
  border: none;
  font-size: 20px;
  color: var(--text-tertiary);
  cursor: pointer;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: background 0.2s;
}

.dialog-close:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.dialog-body {
  padding: 16px 20px;
}

.edit-textarea {
  width: 100%;
  min-height: 160px;
  max-height: 50vh;
  resize: vertical;
  padding: 10px 12px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--bg-surface);
  color: var(--text-primary);
  font: inherit;
  font-size: 14px;
  line-height: 1.5;
  outline: none;
  box-sizing: border-box;
}

.edit-textarea:focus {
  border-color: var(--primary-color);
}

.edit-meta {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
  font-size: 12px;
  color: var(--text-tertiary);
}

.dialog-footer {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding: 14px 20px;
  border-top: 1px solid var(--border-color);
}

.dialog-footer button {
  padding: 8px 20px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  border: none;
  transition: all 0.2s;
}

.btn-cancel {
  background: var(--bg-hover);
  color: var(--text-secondary);
}

.btn-cancel:hover {
  background: var(--bg-cancel-hover);
}

.btn-confirm {
  background: var(--primary-color);
  color: var(--text-white);
}

.btn-confirm:hover:not(:disabled) {
  background: var(--primary-hover);
}

.btn-confirm:disabled {
  opacity: 0.45;
  cursor: default;
}
</style>
