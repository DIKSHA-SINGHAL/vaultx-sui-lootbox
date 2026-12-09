<!--
  AmbientFx.vue
  Fixed background layer: faint grid, scanlines and a few drifting particles.
  Purely decorative, sits behind everything and ignores the mouse.
-->
<template>
  <div class="fx" aria-hidden="true">
    <div class="grid"></div>
    <div class="scan"></div>
    <i v-for="p in particles" :key="p.id" class="p" :style="p.style"></i>
  </div>
</template>

<script>
export default {
  name: 'AmbientFx',
  setup() {
    const particles = Array.from({ length: 14 }, (_, i) => ({
      id: i,
      style: {
        left: `${Math.random() * 100}%`,
        animationDelay: `${Math.random() * 9}s`,
        animationDuration: `${7 + Math.random() * 6}s`,
        ...(i % 4 === 0 ? { background: '#8a7bff', boxShadow: '0 0 4px rgba(138,123,255,.5)' } : {}),
      },
    }))
    return { particles }
  },
}
</script>

<style scoped>
.fx { position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; }
.grid {
  position: absolute; inset: 0;
  background-image:
    linear-gradient(rgba(140, 140, 210, 0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(140, 140, 210, 0.06) 1px, transparent 1px);
  background-size: 44px 44px;
  mask-image: radial-gradient(ellipse at 50% 25%, #000 30%, transparent 80%);
  -webkit-mask-image: radial-gradient(ellipse at 50% 25%, #000 30%, transparent 80%);
}
.scan { position: absolute; inset: 0; background: repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.012) 0 1px, transparent 1px 3px); }
.p {
  position: absolute; bottom: -10px;
  width: 3px; height: 3px; border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 4px rgba(var(--accent-rgb), 0.5);
  opacity: 0;
  animation: float 9s linear infinite;
}
@keyframes float {
  0%   { transform: translateY(0); opacity: 0; }
  10%  { opacity: .45; }
  100% { transform: translateY(-110vh); opacity: 0; }
}
</style>
