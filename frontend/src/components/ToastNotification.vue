<template>
  <div :class="['toast', toast.type]" role="status" aria-live="polite">
    <span class="msg">{{ toast.message }}</span>
    <a v-if="toast.link" :href="toast.link" target="_blank" rel="noopener" class="link">View tx</a>
  </div>
</template>

<script>
export default {
  name: 'ToastNotification',
  props: {
    toast: { type: Object, required: true },   // { message, type, link? }
  },
}
</script>

<style scoped>
.toast {
  position: fixed;
  left: 50%; bottom: 24px;
  transform: translateX(-50%);
  z-index: 300;
  width: max-content; max-width: calc(100vw - 32px);
  display: flex; align-items: center; gap: 14px;
  padding: 11px 16px;
  background: #0f1a15;
  color: var(--accent);
  border: 1px solid rgba(0, 255, 136, 0.3);
  border-radius: var(--radius);
  font-size: 0.875rem;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
  animation: toastIn .18s ease-out;
}
.toast.error { background: #1c0f12; color: var(--danger); border-color: rgba(239, 68, 68, 0.35); }
.link { color: var(--muted); font-size: 0.8rem; white-space: nowrap; }
.link:hover { color: var(--text); }

@keyframes toastIn {
  from { opacity: 0; transform: translate(-50%, 6px); }
  to   { opacity: 1; transform: translate(-50%, 0); }
}
</style>
