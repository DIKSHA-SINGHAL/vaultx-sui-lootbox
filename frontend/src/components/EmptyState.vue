<template>
  <div class="empty">
    <CrateArt v-if="crate" :size="110" />
    <span v-else class="gem" aria-hidden="true">💎</span>
    <p class="title">{{ title }}</p>
    <p v-if="text" class="text">{{ text }}</p>
    <button v-if="action" class="btn btn-primary" @click="$emit('action')">{{ action }}</button>
  </div>
</template>

<script>
import CrateArt from './CrateArt.vue'

export default {
  name: 'EmptyState',
  components: { CrateArt },
  props: {
    title:  { type: String,  required: true },
    text:   { type: String,  default: '' },
    action: { type: String,  default: '' },
    crate:  { type: Boolean, default: false },
  },
  emits: ['action'],
}
</script>

<style scoped>
.empty {
  max-width: 520px;
  margin: 20px auto 0;
  padding: 40px 24px;
  border: 1px dashed var(--line-2);
  border-radius: 14px;
  background: rgba(46, 32, 86, 0.35);
  text-align: center;
  display: flex; flex-direction: column; align-items: center; gap: 8px;
}
.gem {
  font-size: 3rem; line-height: 1.2;
  filter: grayscale(.4) drop-shadow(0 0 8px rgba(var(--accent-rgb), 0.2));
  animation: bob 3s ease-in-out infinite;
}
.title { font-family: var(--display); font-weight: 700; font-size: 1.35rem; letter-spacing: 0.05em; margin-top: 6px; }
.text { color: var(--body); font-size: 0.92rem; }
.btn { margin-top: 14px; }
</style>
