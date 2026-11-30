<script setup>
import FavoriteQuickButton from './FavoriteQuickButton.vue'

defineProps({
  item: { type: Object, required: true },
  isFavoriteTab: { type: Boolean, default: false }
})

const emit = defineEmits([
  'delete-favorite',
  'float-image',
  'annotate-image',
  'relay',
  'interconnect',
  'favorite'
])
</script>

<template>
  <div class="item-content">
    <div class="image-preview">
      <div
        v-for="(source, index) in item.imageSources?.length ? item.imageSources : [item.content]"
        :key="source"
        class="image-tile"
      >
        <img :src="source" :alt="`图片 ${item.id} ${index + 1}`" draggable="false" />
      </div>
    </div>
    <div class="item-meta">
      <span class="meta-time">{{ item.time }}</span>
      <span v-if="item.remark" class="meta-remark" :title="item.remark">{{ item.remark }}</span>
      <span v-if="item.appName" class="meta-app">{{ item.appName }}</span>
      <button
        v-if="isFavoriteTab"
        class="delete-btn"
        title="删除收藏"
        @click.stop="emit('delete-favorite')"
      >
        ✕
      </button>
      <span class="meta-count">{{ item.size }}</span>
      <button
        class="float-btn"
        title="悬浮固定"
        aria-label="悬浮固定"
        @click.stop="emit('float-image')"
        @dblclick.stop
      >
        悬浮固定
      </button>
      <button
        class="float-btn"
        title="标记图片"
        aria-label="标记图片"
        @click.stop="emit('annotate-image')"
        @dblclick.stop
      >
        标记图片
      </button>
      <button
        class="float-btn"
        title="悬浮中转"
        aria-label="悬浮中转"
        @click.stop="emit('relay')"
        @dblclick.stop
      >
        悬浮中转
      </button>
      <button
        class="float-btn interconnect-btn"
        title="互联传输"
        aria-label="互联传输"
        @click.stop="emit('interconnect')"
        @dblclick.stop
      >
        ⇗
      </button>
      <FavoriteQuickButton v-if="!isFavoriteTab" @favorite="emit('favorite')" />
    </div>
  </div>
</template>

<style scoped>
.float-btn {
  flex-shrink: 0;
  border: 0;
  background: transparent;
  color: var(--primary-color);
  border-radius: 4px;
  padding: 4px 6px;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
.float-btn:hover {
  background: var(--bg-accent-light);
}
.interconnect-btn {
  padding: 4px 5px;
  font-size: 14px;
  line-height: 1.2;
}
.item-content {
  padding: 5px 10px;
}

.image-preview {
  border-radius: 8px;
  overflow: hidden;
  background: var(--bg-app);
}

.image-preview img {
  width: 100%;
  max-height: 160px;
  object-fit: contain;
  display: block;
}

.item-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  color: var(--text-tertiary);
  font-size: 12px;
  position: relative;
}

.meta-time {
  flex: 1;
}

.meta-app {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  background: var(--bg-accent-light);
  color: var(--primary-color);
  border-radius: 4px;
  font-size: 11px;
  font-weight: 500;
}

.meta-remark {
  display: inline-flex;
  align-items: center;
  min-width: 0;
  max-width: 240px;
  padding: 2px 8px;
  background: var(--bg-warning-light);
  color: var(--text-warning);
  border-radius: 4px;
  font-size: 11px;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.delete-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: var(--text-tertiary);
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.2s;
  font-size: 16px;
  margin-left: auto;
}

.delete-btn:hover {
  color: var(--text-danger);
  background: var(--bg-danger-light);
}

.meta-count {
  color: var(--text-secondary);
}
</style>
