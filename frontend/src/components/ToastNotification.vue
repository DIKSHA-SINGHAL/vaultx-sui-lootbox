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
  padding: 12px 18px;
  background: linear-gradient(160deg, #281d4a, #1c1537);
  color: var(--accent);
  border: 1px solid rgba(var(--accent-rgb), 0.35);
  border-radius: 10px;
  font-size: 0.9rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45), 0 0 10px rgba(var(--accent-rgb), 0.08);
  animation: toastIn .18s ease-out;
}
.toast.error { color: var(--danger); border-color: rgba(255, 90, 90, 0.4); box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45); }
.link { color: var(--muted); font-size: 0.8rem; white-space: nowrap; }
.link:hover { color: var(--text); }
@keyframes toastIn {
  from { opacity: 0; transform: translate(-50%, 6px); }
  to   { opacity: 1; transform: translate(-50%, 0); }
}
@media (max-width: 720px) {
  .toast { bottom: calc(84px + env(safe-area-inset-bottom)); }
}
</style>
