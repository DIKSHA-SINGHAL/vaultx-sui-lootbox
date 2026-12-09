<!--
  CrateArt.vue
  The loot box picture. `rings` adds the spinning rings and floor light
  used on the big hero versions; `shaking` is for the moment it's opening.
-->
<template>
  <div :class="['crate-wrap', { rings, shaking }]" :style="{ '--size': size + 'px' }">
    <template v-if="rings">
      <div class="ring"></div>
      <div class="ring r2"></div>
      <div class="floor"></div>
    </template>
    <svg class="crate" viewBox="0 0 200 210" role="img" aria-label="Loot box">
      <use href="#vx-crate" />
    </svg>
  </div>
</template>

<script>
export default {
  name: 'CrateArt',
  props: {
    size:    { type: Number,  default: 160 },
    rings:   { type: Boolean, default: false },
    shaking: { type: Boolean, default: false },
  },
}
</script>

<style scoped>
.crate-wrap {
  position: relative;
  width: var(--size);
  height: var(--size);
  display: grid; place-items: center;
  flex-shrink: 0;
}
.crate-wrap.rings { width: calc(var(--size) * 1.25); height: calc(var(--size) * 1.25); }

.crate {
  width: var(--size);
  height: calc(var(--size) * 1.05);
  overflow: visible;
  position: relative;
  filter: drop-shadow(0 0 10px rgba(var(--accent-rgb), 0.22)) drop-shadow(0 16px 18px rgba(0, 0, 0, 0.45));
  animation: bob 3s ease-in-out infinite;
}
.shaking .crate {
  animation: shake .12s linear infinite;
  filter: drop-shadow(0 0 18px rgba(var(--accent-rgb), 0.45)) drop-shadow(0 16px 18px rgba(0, 0, 0, 0.45));
}

.ring {
  position: absolute; inset: 0;
  border-radius: 50%;
  border: 1px dashed rgba(var(--accent-rgb), 0.3);
  animation: spin 18s linear infinite;
}
.ring.r2 {
  inset: 12%;
  border: 1px solid rgba(var(--accent-rgb), 0.14);
  border-top-color: rgba(var(--accent-rgb), 0.8);
  animation-duration: 6s;
  animation-direction: reverse;
  box-shadow: 0 0 13px rgba(var(--accent-rgb), 0.07);
}
.floor {
  position: absolute; bottom: 8%;
  width: 66%; height: 10%;
  border-radius: 50%;
  background: radial-gradient(rgba(var(--accent-rgb), 0.22), transparent 70%);
  filter: blur(6px);
}
</style>
