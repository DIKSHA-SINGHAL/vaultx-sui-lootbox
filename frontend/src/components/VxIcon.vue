<!--
  VxIcon.vue
  Small line-art icons drawn for VaultX (tabs, rulebook). They take the
  surrounding text colour, with a soft tinted fill for depth.
-->
<template>
  <svg class="vx-icon" :width="size" :height="size" viewBox="0 0 24 24" fill="none"
       stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <!-- crate: isometric box with lid seam -->
    <template v-if="name === 'crate'">
      <path d="M12 2.8 20.5 7.4v9.2L12 21.2 3.5 16.6V7.4Z" fill="currentColor" fill-opacity=".14" />
      <path d="M3.5 7.4 12 12l8.5-4.6M12 12v9.2" />
      <path d="M7.7 5.1 16.3 9.7v3.1" />
    </template>

    <!-- key -->
    <template v-else-if="name === 'key'">
      <circle cx="8" cy="8" r="4.6" fill="currentColor" fill-opacity=".14" />
      <circle cx="8" cy="8" r="1.5" />
      <path d="m11.3 11.3 9 9M16.6 16.6l2.2-2.2M18.9 18.9l1.6-1.6" />
    </template>

    <!-- gem: cut diamond -->
    <template v-else-if="name === 'gem'">
      <path d="M6.6 3.6h10.8L21.4 9 12 20.6 2.6 9Z" fill="currentColor" fill-opacity=".14" />
      <path d="M2.6 9h18.8M9.2 3.6 7.6 9 12 20.6 16.4 9l-1.6-5.4" />
    </template>

    <!-- scroll / rulebook -->
    <template v-else-if="name === 'scroll'">
      <path d="M6.5 3.5h11a2 2 0 0 1 2 2v11.2" />
      <path d="M17.5 3.5v14.2a2.8 2.8 0 0 1-2.8 2.8H6.2a2.7 2.7 0 0 1-2.7-2.7v-1.3h11.2v1.4a2.6 2.6 0 0 0 2.8 2.6" fill="currentColor" fill-opacity=".14" />
      <path d="M6.5 3.5a2 2 0 0 0-2 2v10.8M8.6 8h5.5M8.6 11.4h5.5" />
    </template>

    <!-- dice: on-chain randomness -->
    <template v-else-if="name === 'dice'">
      <rect x="3.5" y="3.5" width="17" height="17" rx="3.5" fill="currentColor" fill-opacity=".14" />
      <circle cx="8.3" cy="8.3" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="15.7" cy="15.7" r="1.1" fill="currentColor" stroke="none" />
    </template>

    <!-- shield with lock: nobody can game the roll -->
    <template v-else-if="name === 'shield'">
      <path d="M12 2.8 19.5 5.6v5.6c0 4.6-3.1 8.2-7.5 10-4.4-1.8-7.5-5.4-7.5-10V5.6Z" fill="currentColor" fill-opacity=".14" />
      <rect x="9" y="11" width="6" height="4.8" rx="1" />
      <path d="M10.2 11V9.6a1.8 1.8 0 0 1 3.6 0V11" />
    </template>

    <!-- magnifier over a chain link: check it yourself -->
    <template v-else-if="name === 'search'">
      <circle cx="10.5" cy="10.5" r="6.5" fill="currentColor" fill-opacity=".14" />
      <path d="m15.4 15.4 5.1 5.1" />
      <path d="M8.2 11.6 7.6 11a1.7 1.7 0 0 1 2.4-2.4l.6.6M12.8 9.4l.6.6a1.7 1.7 0 0 1-2.4 2.4l-.6-.6M9.4 10.4l2.2.2" />
    </template>

    <!-- crown: guaranteed legendary -->
    <template v-else-if="name === 'crown'">
      <path d="M3.5 8.2 7.8 12 12 5l4.2 7 4.3-3.8-1.8 9.6H5.3Z" fill="currentColor" fill-opacity=".18" />
      <path d="M5.3 20.2h13.4" />
      <circle cx="12" cy="5" r=".6" fill="currentColor" />
    </template>
  </svg>
</template>

<script>
export default {
  name: 'VxIcon',
  props: {
    name: { type: String, required: true },
    size: { type: [Number, String], default: 18 },
  },
}
</script>

<style scoped>
.vx-icon { display: block; flex-shrink: 0; }
</style>
