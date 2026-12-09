<template>
  <section>
    <!-- Waiting on the wallet / chain -->
    <div v-if="stage === 'opening'" class="stage">
      <CrateArt :size="170" shaking />
      <p class="stage-k">Opening box</p>
      <p class="stage-sub">Approve in your wallet, then the chain rolls your item.</p>
    </div>

    <!-- Counting up to the real on-chain roll -->
    <div v-else-if="stage === 'rolling'" class="stage">
      <p class="stage-k">Rolling on-chain</p>
      <div class="roll">{{ String(displayRoll).padStart(2, '0') }}</div>
    </div>

    <!-- Reveal -->
    <div v-else-if="stage === 'reveal' && revealedItem" :class="['reveal', rarity.key]" :style="{ '--c': rarity.color }">
      <div v-if="big" class="rays"></div>
      <div class="burst"></div>
      <div class="shock"></div>
      <div v-if="big" class="shock s2"></div>
      <div v-if="big" class="confetti" aria-hidden="true">
        <i v-for="c in confetti" :key="c.id" :style="c.style"></i>
      </div>

      <div class="reveal-inner">
        <div class="tier-banner">{{ rarity.label }} drop</div>
        <ItemCard class="reveal-card" :item="revealedItem" size="large" />
        <div class="roll-line">
          On-chain roll <b>{{ finalRoll }}</b> <span>(0–99)</span>
          <template v-if="pityHit"> · <em>Pity guarantee</em></template>
        </div>
        <div class="reveal-actions">
          <button class="btn btn-lg" @click="$emit('viewCollection')">View collection</button>
          <button class="btn btn-primary btn-lg" @click="$emit('dismiss')">
            {{ lootBoxes.length ? `Open next (${lootBoxes.length})` : 'Done' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Boxes waiting to be opened -->
    <div v-else-if="lootBoxes.length">
      <div class="sec-title">
        Your boxes <span>{{ lootBoxes.length }} ready</span>
      </div>
      <div class="boxes">
        <div v-for="box in lootBoxes" :key="box.id" class="box">
          <span class="no">#{{ box.boxNumber }}</span>
          <CrateArt :size="crateSize" />
          <div class="when">Bought {{ fmtDate(box.purchasedAt) }}</div>
          <button class="btn btn-primary open" :disabled="opening" @click="$emit('open', box)">Open</button>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { fmtDate }   from '../utils/format.js'
import { getRarity } from '../config/rarity.js'
import ItemCard      from './ItemCard.vue'
import CrateArt      from './CrateArt.vue'

const CONFETTI_COLOURS = ['#ffb020', 'var(--accent)', '#b04dff', '#3d8bff', '#ffffff']

export default {
  name: 'BoxesSection',
  components: { ItemCard, CrateArt },
  props: {
    lootBoxes:    { type: Array,   required: true },
    stage:        { type: String,  default: 'idle' },
    opening:      { type: Boolean, default: false },
    displayRoll:  { type: Number,  default: 0 },
    finalRoll:    { type: Number,  default: null },
    pityHit:      { type: Boolean, default: false },
    revealedItem: { type: Object,  default: null },
  },
  emits: ['open', 'dismiss', 'viewCollection'],
  setup(props) {
    const rarity = computed(() => getRarity(props.revealedItem?.rarity))
    // Epic and Legendary get the full show: rays, double shockwave, confetti
    const big = computed(() => (props.revealedItem?.rarity ?? 0) >= 2)

    const confetti = Array.from({ length: 36 }, (_, i) => ({
      id: i,
      style: {
        left: `${Math.random() * 100}%`,
        background: CONFETTI_COLOURS[i % CONFETTI_COLOURS.length],
        animationDelay: `${Math.random() * 3.6}s`,
        animationDuration: `${2.8 + Math.random() * 2}s`,
      },
    }))

    const narrow = ref(window.innerWidth <= 720)
    const onResize = () => { narrow.value = window.innerWidth <= 720 }
    onMounted(() => window.addEventListener('resize', onResize))
    onBeforeUnmount(() => window.removeEventListener('resize', onResize))
    const crateSize = computed(() => (narrow.value ? 96 : 130))

    return { fmtDate, rarity, big, confetti, crateSize }
  },
}
</script>

<style scoped>
.sec-title {
  display: flex; justify-content: space-between; align-items: center;
  margin-bottom: 16px;
  font-family: var(--display); font-weight: 700;
  font-size: 0.9rem; letter-spacing: 0.22em; text-transform: uppercase;
  color: var(--purple-hi);
}
.sec-title span { letter-spacing: 0.1em; color: var(--faint); }

.boxes { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 18px; }
.box {
  position: relative;
  display: flex; flex-direction: column; align-items: center;
  padding: 26px 20px 20px;
  border-radius: 14px;
  text-align: center;
  border: 1px solid var(--purple-line);
  background:
    radial-gradient(circle at 50% 35%, rgba(var(--purple-rgb), 0.16), transparent 60%),
    linear-gradient(160deg, #2b204f, #1b1435);
  box-shadow: 0 0 14px rgba(var(--purple-rgb), 0.08);
  transition: transform .2s, box-shadow .2s;
}
.box:hover { transform: translateY(-4px); border-color: rgba(var(--purple-rgb), 0.6); box-shadow: 0 0 24px rgba(var(--purple-rgb), 0.22); }
.no {
  position: absolute; top: 12px; left: 12px;
  padding: 3px 8px; border-radius: 4px;
  font-family: var(--mono); font-size: 0.75rem;
  color: var(--purple-hi); background: var(--purple-soft); border: 1px solid var(--purple-line);
}
.when { margin: 10px 0 16px; font-size: 0.82rem; color: var(--muted); }
.open { width: 100%; }

/* opening + rolling */
.stage {
  min-height: 420px;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 12px; text-align: center;
}
.stage-k {
  font-family: var(--display); font-weight: 700;
  letter-spacing: 0.4em; text-transform: uppercase;
  color: var(--purple-hi);
  animation: pulse 1.4s ease-in-out infinite;
}
.stage-sub { font-size: 0.88rem; color: var(--faint); }
.roll {
  font-family: var(--display); font-weight: 700;
  font-size: 6.5rem; line-height: 1;
  color: var(--accent);
  text-shadow: 0 0 13px rgba(var(--accent-rgb), 0.5), 0 0 33px rgba(var(--accent-rgb), 0.25);
}

/* reveal */
.reveal {
  position: relative;
  min-height: 640px;
  display: grid; place-items: center;
  overflow: hidden;
  border-radius: 16px;
}
.rays {
  position: absolute; width: 1100px; height: 1100px; border-radius: 50%;
  background: repeating-conic-gradient(from 0deg, color-mix(in srgb, var(--c) 9%, transparent) 0 6deg, transparent 6deg 18deg);
  mask-image: radial-gradient(circle, #000 10%, transparent 60%);
  -webkit-mask-image: radial-gradient(circle, #000 10%, transparent 60%);
  animation: spin 30s linear infinite;
}
.burst {
  position: absolute; width: 520px; height: 520px; border-radius: 50%;
  background: radial-gradient(circle, color-mix(in srgb, var(--c) 22%, transparent), color-mix(in srgb, var(--c) 6%, transparent) 40%, transparent 70%);
  animation: breathe 2.4s ease-in-out infinite;
}
@keyframes breathe { 50% { transform: scale(1.08); opacity: .8; } }
.shock {
  position: absolute; width: 300px; height: 300px; border-radius: 50%;
  border: 1px solid color-mix(in srgb, var(--c) 45%, transparent);
  animation: shock 2.4s ease-out infinite;
}
.shock.s2 { animation-delay: 1.2s; }
@keyframes shock { from { transform: scale(.6); opacity: 1; } to { transform: scale(2.3); opacity: 0; } }
.confetti { position: absolute; inset: 0; pointer-events: none; }
.confetti i { position: absolute; top: -20px; width: 7px; height: 12px; border-radius: 2px; animation: fall 3.6s linear infinite; }
@keyframes fall { to { transform: translateY(720px) rotate(720deg); } }

.reveal-inner {
  position: relative; z-index: 2;
  display: flex; flex-direction: column; align-items: center; gap: 18px;
  padding: 30px 16px;
}
.tier-banner {
  font-family: var(--display); font-weight: 700;
  font-size: 1.1rem; letter-spacing: 0.55em; padding-left: 0.55em;
  text-transform: uppercase; text-align: center;
  color: var(--c);
  text-shadow: 0 0 7px color-mix(in srgb, var(--c) 45%, transparent), 0 0 22px color-mix(in srgb, var(--c) 30%, transparent);
}
.reveal-card { width: 300px; animation: pop .7s cubic-bezier(.2, 1.6, .4, 1) both; }
@keyframes pop { from { transform: scale(.3) rotateY(180deg); opacity: 0; } to { transform: none; opacity: 1; } }
.roll-line { font-family: var(--display); font-size: 0.95rem; letter-spacing: 0.16em; text-transform: uppercase; color: var(--body); text-align: center; }
.roll-line b { color: #fff; font-size: 1.15rem; text-shadow: 0 0 5px rgba(255, 255, 255, 0.4); }
.roll-line span { color: var(--faint); }
.roll-line em { font-style: normal; color: var(--legendary); }
.reveal-actions { display: flex; gap: 12px; flex-wrap: wrap; justify-content: center; }

@media (max-width: 720px) {
  .boxes { grid-template-columns: 1fr 1fr; gap: 12px; }
  .box { padding: 24px 12px 14px; }
  .open { font-size: 0.8rem; }
  .reveal { min-height: 600px; }
  .reveal-card { width: 250px; }
  .tier-banner { font-size: 0.95rem; letter-spacing: 0.35em; }
  .roll { font-size: 5rem; }
  .reveal-actions { width: 100%; flex-direction: column-reverse; }
  .reveal-actions .btn { width: 100%; }
}
</style>
