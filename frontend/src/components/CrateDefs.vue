<!--
  CrateDefs.vue
  The loot-box drawing, defined once as an SVG <symbol> so every <CrateArt>
  can reuse it. Mounted a single time in App.vue. Accent-coloured parts use
  CSS variables, so the crate follows the theme.
-->
<template>
  <svg width="0" height="0" class="crate-defs" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="vxTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#383862"/><stop offset="1" stop-color="#24243f"/></linearGradient>
      <linearGradient id="vxLeft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#23233d"/><stop offset="1" stop-color="#131325"/></linearGradient>
      <linearGradient id="vxRight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e2e52"/><stop offset="1" stop-color="#1a1a36"/></linearGradient>
      <linearGradient id="vxBand" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a3a5e"/><stop offset=".5" stop-color="#5a5a86"/><stop offset="1" stop-color="#3a3a5e"/></linearGradient>
      <radialGradient id="vxCore">
        <stop offset="0" style="stop-color: var(--accent-pale)"/>
        <stop offset=".45" style="stop-color: var(--accent)"/>
        <stop offset="1" style="stop-color: var(--accent); stop-opacity: 0"/>
      </radialGradient>
      <filter id="vxSoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter>

      <symbol id="vx-crate" viewBox="0 0 200 210">
        <ellipse cx="100" cy="196" rx="62" ry="10" fill="#000" opacity=".45"/>
        <!-- left face: vault dial -->
        <g transform="matrix(0.7,0.4,0,0.8,30,70)">
          <rect width="100" height="100" fill="url(#vxLeft)"/>
          <rect x="0" y="22" width="100" height="10" fill="url(#vxBand)"/>
          <rect x="0" y="80" width="100" height="8" fill="url(#vxBand)" opacity=".8"/>
          <circle cx="50" cy="56" r="15" fill="none" stroke="#5a5a86" stroke-width="3"/>
          <circle cx="50" cy="56" r="6" fill="#0a0a16" style="stroke: var(--accent); stroke-opacity: .6" stroke-width="1.5"/>
          <path d="M50 41v6M50 65v6M35 56h6M59 56h6" stroke="#5a5a86" stroke-width="2.5"/>
          <g fill="#6c6c9a"><circle cx="8" cy="40" r="2.2"/><circle cx="92" cy="40" r="2.2"/><circle cx="8" cy="72" r="2.2"/><circle cx="92" cy="72" r="2.2"/></g>
        </g>
        <!-- right face: glowing ? panel -->
        <g transform="matrix(0.7,-0.4,0,0.8,100,110)">
          <rect width="100" height="100" fill="url(#vxRight)"/>
          <rect x="0" y="22" width="100" height="10" fill="url(#vxBand)"/>
          <rect x="0" y="80" width="100" height="8" fill="url(#vxBand)" opacity=".8"/>
          <rect x="30" y="38" width="40" height="38" rx="5" fill="#0a0a16" style="stroke: var(--accent); stroke-opacity: .55" stroke-width="2"/>
          <text x="50" y="67" text-anchor="middle" font-family="Rajdhani,sans-serif" font-weight="700" font-size="30" style="fill: var(--accent)" filter="url(#vxSoft)" opacity=".7">?</text>
          <text x="50" y="67" text-anchor="middle" font-family="Rajdhani,sans-serif" font-weight="700" font-size="30" style="fill: var(--accent-pale)">?</text>
          <g fill="#6c6c9a"><circle cx="8" cy="40" r="2.2"/><circle cx="92" cy="40" r="2.2"/><circle cx="8" cy="72" r="2.2"/><circle cx="92" cy="72" r="2.2"/></g>
        </g>
        <!-- lid -->
        <g transform="matrix(0.7,-0.4,0.7,0.4,30,70)">
          <rect width="100" height="100" fill="url(#vxTop)"/>
          <rect x="6" y="6" width="88" height="88" fill="none" stroke="#3e3e66" stroke-width="2"/>
          <path d="M50 26 L71 38 L71 62 L50 74 L29 62 L29 38 Z" fill="#0f0f22" style="stroke: var(--accent); stroke-opacity: .5" stroke-width="2"/>
          <circle cx="50" cy="50" r="9" fill="url(#vxCore)"/>
        </g>
        <!-- light leaking from the lid seam -->
        <path d="M30 87.6 L100 127.6 L170 87.6" fill="none" style="stroke: var(--accent)" stroke-width="4" opacity=".35" filter="url(#vxSoft)"/>
        <path d="M30 87.6 L100 127.6 L170 87.6" fill="none" style="stroke: var(--accent-hi)" stroke-width="1.3"/>
        <!-- edges -->
        <path d="M100 30 L170 70 L100 110 L30 70 Z M100 110 V190 M30 70 V150 L100 190 L170 150 V70" fill="none" stroke="#6f6fa0" stroke-opacity=".7" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M30 70 L100 30 L170 70" fill="none" stroke="#9a9ac8" stroke-opacity=".6" stroke-width="1.4"/>
      </symbol>
    </defs>
  </svg>
</template>

<script>
export default { name: 'CrateDefs' }
</script>

<style scoped>
.crate-defs { position: absolute; width: 0; height: 0; overflow: hidden; }
</style>
