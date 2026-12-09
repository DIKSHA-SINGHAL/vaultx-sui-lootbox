<template>
  <div class="empty">
    <p class="title">{{ title }}</p>
    <p v-if="text" class="text">{{ text }}</p>
    <button v-if="action" class="btn btn-sm" @click="$emit('action')">{{ action }}</button>
  </div>
</template>

<script>
export default {
  name: 'EmptyState',
  props: {
    title:  { type: String, required: true },
    text:   { type: String, default: '' },
    action: { type: String, default: '' },
  },
  emits: ['action'],
}
</script>

<style scoped>
.empty {
  border: 1px dashed var(--line-2);
  border-radius: var(--radius);
  padding: 48px 24px;
  text-align: center;
  display: flex; flex-direction: column; align-items: center; gap: 6px;
}
.title { font-weight: 500; }
.text { color: var(--muted); font-size: 0.875rem; }
.btn { margin-top: 12px; }
</style>
