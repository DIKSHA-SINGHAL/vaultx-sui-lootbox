<template>
  <section class="hero">
    <div class="copy">
      <span class="tag">◆ 1 random NFT inside</span>
      <h1>Mystery<br>loot box</h1>
      <p>
        Every box holds one item. Its rarity is rolled on-chain by Sui's random beacon,
        so nobody can rig the result.
      </p>

      <div class="buyrow">
        <div>
          <div class="price-k">Price</div>
          <div class="price">{{ price }}<span>SUI</span></div>
        </div>
        <button class="btn btn-primary btn-lg buy-btn" :disabled="buying || paused" @click="$emit('buy')">
          <span v-if="buying" class="spinner"></span>
          {{ paused ? 'Sales paused' : buying ? 'Confirm in wallet' : 'Buy box' }}
        </button>
      </div>
      <p v-if="paused" class="paused">The vault is closed for now. Check back soon.</p>
    </div>

    <CrateArt class="art" :size="crateSize" rings />
  </section>
</template>

<script>
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { mistsToSui } from '../utils/format.js'
import CrateArt from './CrateArt.vue'

export default {
  name: 'BuySection',
  components: { CrateArt },
  props: {
    buying:    { type: Boolean, default: false },
    paused:    { type: Boolean, default: false },
    priceMist: { type: [BigInt, Number, String], required: true },
  },
  emits: ['buy'],
  setup(props) {
    const price = computed(() => String(Number(mistsToSui(props.priceMist))))

    const narrow = ref(window.innerWidth <= 720)
    const onResize = () => { narrow.value = window.innerWidth <= 720 }
    onMounted(() => window.addEventListener('resize', onResize))
    onBeforeUnmount(() => window.removeEventListener('resize', onResize))
    const crateSize = computed(() => (narrow.value ? 140 : 210))

    return { price, crateSize }
  },
}
</script>

<style scoped>
.hero {
  position: relative;
  max-width: 980px;
  margin: 10px auto 0;
  min-height: 380px;
  padding: 44px 52px;
  border-radius: 16px;
  display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 20px;
  background:
    radial-gradient(420px 320px at 78% 50%, rgba(var(--accent-rgb), 0.08), transparent 65%),
    radial-gradient(520px 380px at 10% 100%, rgba(var(--purple-rgb), 0.16), transparent 65%),
    linear-gradient(160deg, #2b204f, #1b1435);
  border: 1px solid var(--purple-line);
  box-shadow: 0 0 26px rgba(var(--purple-rgb), 0.12), inset 0 0 60px rgba(var(--accent-rgb), 0.025);
}
/* a light that travels around the border */
.hero::before {
  content: ''; position: absolute; inset: -1px;
  border-radius: 16px; padding: 1px;
  background: conic-gradient(from var(--a), transparent 0 70%, rgba(var(--purple-rgb), 0.6) 77%, rgba(var(--accent-rgb), 0.6) 83%, transparent 90%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  animation: orbit 5s linear infinite;
  pointer-events: none;
}
@property --a { syntax: '<angle>'; inherits: false; initial-value: 0deg; }
@keyframes orbit { to { --a: 360deg; } }

.tag {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 5px 10px;
  border-radius: 4px;
  background: var(--purple-soft);
  border: 1px solid var(--purple-line);
  font-family: var(--display); font-weight: 700;
  font-size: 0.78rem; letter-spacing: 0.24em; text-transform: uppercase;
  color: var(--purple-hi);
}
h1 {
  margin: 14px 0 12px;
  font-family: var(--display);
  font-size: 3.6rem; line-height: .95;
  letter-spacing: 0.04em; text-transform: uppercase;
  text-shadow: 0 0 16px rgba(var(--accent-rgb), 0.12);
}
.copy > p { max-width: 420px; color: var(--body); line-height: 1.65; }

.buyrow { display: flex; align-items: flex-end; gap: 22px; margin-top: 28px; flex-wrap: wrap; }
.price-k { font-size: 0.65rem; letter-spacing: 0.2em; color: var(--faint); text-transform: uppercase; margin-bottom: 6px; }
.price {
  font-family: var(--display); font-weight: 700;
  font-size: 2.8rem; line-height: .9;
  color: var(--accent);
  text-shadow: 0 0 9px rgba(var(--accent-rgb), 0.35);
}
.price span { margin-left: 4px; font-size: 1rem; letter-spacing: 0.1em; color: var(--muted); text-shadow: none; }
.buy-btn { min-width: 220px; }
.paused { margin-top: 14px; font-size: 0.88rem; color: var(--legendary); }

@media (max-width: 720px) {
  .hero {
    grid-template-columns: 1fr;
    justify-items: center;
    text-align: center;
    min-height: 0;
    padding: 24px 20px;
  }
  .art { order: -1; margin: -6px 0 -10px; }
  h1 { font-size: 2.4rem; }
  .copy > p { margin: 0 auto; font-size: 0.95rem; }
  .tag { font-size: 0.7rem; letter-spacing: 0.18em; }
  .buyrow { flex-direction: column; align-items: stretch; gap: 16px; }
  .buy-btn { width: 100%; min-width: 0; }
}
</style>
