<!--
  ItemCard.vue
  size="grid"  — collection card with Transfer / Burn buttons
  size="large" — bigger card for the reveal and the details popup (no buttons)
-->
<template>
  <article
    :class="['nft', rarity.key, size, { clickable }]"
    :tabindex="clickable ? 0 : undefined"
    @click="clickable && $emit('click', item)"
    @keydown.enter="clickable && $emit('click', item)"
  >
    <div class="nft-in">
      <span class="tag">{{ rarity.label }}</span>
      <span class="pw">⚡ {{ item.power }}</span>

      <div class="art">
        <div class="halo"></div>
        <span class="em" aria-hidden="true">{{ picked.emoji }}</span>
      </div>

      <div class="meta">
        <h4>{{ picked.name }}</h4>
        <p v-if="size === 'large'" class="subname">{{ picked.subname }}</p>
        <div class="sub mono">
          <span>Box #{{ item.originBox }}</span>
          <span>{{ fmtDate(item.mintedAt) }}</span>
        </div>
        <div class="stat" :title="`Power ${item.power} / 50`"><i :style="{ width: powerPct + '%' }"></i></div>

        <div v-if="size === 'grid'" class="acts">
          <button class="btn btn-sm" @click.stop="$emit('clickTransfer', item)">Transfer</button>
          <button class="btn btn-sm btn-danger" @click.stop="$emit('clickBurn', item)">Burn</button>
        </div>
      </div>
    </div>
  </article>
</template>

<script>
import { computed } from 'vue'
import { getRarity } from '../config/rarity.js'
import { pickItem }  from '../config/items.js'
import { fmtDate }   from '../utils/format.js'

export default {
  name: 'ItemCard',
  props: {
    item:      { type: Object,  required: true },
    size:      { type: String,  default: 'large' },   // 'large' | 'grid'
    clickable: { type: Boolean, default: false },
  },
  emits: ['click', 'clickTransfer', 'clickBurn'],
  setup(props) {
    const rarity = computed(() => getRarity(props.item.rarity))
    const picked = computed(() => pickItem(props.item.rarity, props.item.id))
    const powerPct = computed(() => Math.max(4, Math.min(100, (Number(props.item.power) / 50) * 100)))
    return { rarity, picked, powerPct, fmtDate }
  },
}
</script>

<style scoped>
.nft {
  --c: var(--common); --c2: #5c6b7a;
  position: relative;
  width: 100%;
  border-radius: 16px;
  padding: 2px;
  background: linear-gradient(160deg, var(--c), #362862 40%, var(--c2));
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.02), 0 0 14px color-mix(in srgb, var(--c) 25%, transparent), 0 20px 40px rgba(0, 0, 0, 0.25);
  transition: transform .25s;
}
.nft.rare      { --c: var(--rare); --c2: #1d4fa8; }
.nft.epic      { --c: var(--epic); --c2: #6a1fb0; }
.nft.legendary { --c: var(--legendary); --c2: #ff5e00; animation: legGlow 2.4s ease-in-out infinite; }
@keyframes legGlow {
  50% { box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.03), 0 0 25px rgba(255, 176, 32, 0.35), 0 20px 40px rgba(0, 0, 0, 0.25); }
}
.nft.clickable { cursor: pointer; }
.nft.clickable:hover { transform: translateY(-6px); }

.nft-in { position: relative; height: 100%; border-radius: 14px; overflow: hidden; background: #1a1233; }
/* faint holographic sweep on legendaries */
.legendary .nft-in::after {
  content: ''; position: absolute; inset: 0; pointer-events: none;
  mix-blend-mode: color-dodge; opacity: .1;
  background: linear-gradient(115deg, transparent 35%, #ff7ad9 44%, #7af0ff 50%, #fff27a 56%, transparent 65%);
  background-size: 250% 100%;
  animation: foil 3.5s ease-in-out infinite;
}
@keyframes foil { 0% { background-position: 120% 0; } 100% { background-position: -120% 0; } }

.tag {
  position: absolute; top: 12px; left: 12px; z-index: 2;
  padding: 4px 10px; border-radius: 4px;
  font-family: var(--display); font-weight: 700;
  font-size: 0.72rem; letter-spacing: 0.18em; text-transform: uppercase;
  color: #0b0b14; background: var(--c);
  box-shadow: 0 0 7px color-mix(in srgb, var(--c) 40%, transparent);
}
.pw {
  position: absolute; top: 12px; right: 12px; z-index: 2;
  padding: 3px 10px; border-radius: 4px;
  font-family: var(--display); font-weight: 700; font-size: 1rem;
  color: #fff;
  background: rgba(0, 0, 0, 0.45);
  border: 1px solid color-mix(in srgb, var(--c) 60%, transparent);
  text-shadow: 0 0 4px color-mix(in srgb, var(--c) 40%, transparent);
}

.art {
  position: relative;
  aspect-ratio: 1 / 0.9;
  display: grid; place-items: center;
  overflow: hidden;
  background:
    radial-gradient(circle at 50% 55%, color-mix(in srgb, var(--c) 30%, transparent), transparent 62%),
    linear-gradient(180deg, color-mix(in srgb, var(--c) 12%, #1a1233), #1a1233);
}
.art::before {
  content: ''; position: absolute; inset: 0;
  background: repeating-linear-gradient(45deg, rgba(140, 140, 210, 0.06) 0 2px, transparent 2px 10px);
}
.halo {
  position: absolute; width: 62%; aspect-ratio: 1; border-radius: 50%;
  border: 1px solid color-mix(in srgb, var(--c) 60%, transparent);
  box-shadow: 0 0 16px color-mix(in srgb, var(--c) 22%, transparent), inset 0 0 16px color-mix(in srgb, var(--c) 16%, transparent);
}
.em {
  position: relative;
  font-size: 5.2rem; line-height: 1;
  filter: drop-shadow(0 0 6px color-mix(in srgb, var(--c) 60%, transparent)) drop-shadow(0 10px 12px rgba(0, 0, 0, 0.5));
  animation: bob 3.4s ease-in-out infinite;
}

.meta { padding: 16px 16px 14px; border-top: 1px solid color-mix(in srgb, var(--c) 30%, transparent); }
h4 { font-family: var(--display); font-size: 1.35rem; letter-spacing: 0.03em; margin-bottom: 4px; }
.subname { font-size: 0.82rem; color: var(--muted); font-style: italic; margin-bottom: 6px; }
.sub { display: flex; justify-content: space-between; gap: 8px; font-size: 0.75rem; color: var(--muted); }
.stat { margin-top: 12px; height: 6px; border-radius: 3px; background: rgba(150, 115, 235, 0.16); overflow: hidden; }
.stat i {
  display: block; height: 100%;
  background: linear-gradient(90deg, color-mix(in srgb, var(--c) 50%, transparent), var(--c));
  box-shadow: 0 0 5px color-mix(in srgb, var(--c) 40%, transparent);
}
.acts { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 14px; }
.acts .btn { width: 100%; }

.large h4 { font-size: 1.6rem; }
.large .em { font-size: 6.4rem; }

@media (max-width: 720px) {
  .grid .em { font-size: 3.2rem; }
  .grid .meta { padding: 10px; }
  .grid h4 { font-size: 1.02rem; }
  .grid .sub span:last-child { display: none; }
  .grid .tag { top: 8px; left: 8px; padding: 3px 6px; font-size: 0.58rem; letter-spacing: 0.1em; }
  .grid .pw { top: 8px; right: 8px; padding: 2px 6px; font-size: 0.8rem; }
  .grid .acts { grid-template-columns: 1fr; gap: 6px; margin-top: 10px; }
  .large .em { font-size: 5rem; }
}
</style>
