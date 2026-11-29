<script setup>
const emit = defineEmits(['favorite'])
</script>

<template>
  <button
    type="button"
    class="favorite-quick-btn"
    title="收藏"
    aria-label="收藏"
    @click.stop="emit('favorite')"
    @dblclick.stop
  >
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </button>
</template>

<style scoped>
.favorite-quick-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--text-tertiary);
  cursor: pointer;
  transition: all 0.2s;
}

.favorite-quick-btn:hover {
  color: var(--icon-warning);
  background: var(--bg-warning-light);
}

.favorite-quick-btn svg {
  width: 14px;
  height: 14px;
}
</style>
