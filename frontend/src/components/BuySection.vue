<template>
  <section class="section">
    <div class="section-label">Get a Box</div>

    <div class="buy-card" :class="{ busy: buying || paused }" @click="!buying && !paused && $emit('buy')">
      <div class="buy-left">
        <div class="buy-icon">📦</div>
        <div>
          <div class="buy-title">Loot Box</div>
          <div class="buy-sub">Random NFT inside · Provably fair on-chain roll</div>
        </div>
      </div>
      <div class="buy-right">
        <div class="buy-price">{{ price }} <span class="price-unit">SUI</span></div>
        <button class="buy-btn" :disabled="buying || paused" @click.stop="$emit('buy')">
          <span v-if="buying" class="spinner"></span>
          {{ paused ? 'PAUSED' : buying ? 'CONFIRM IN WALLET' : 'BUY NOW' }}
        </button>
      </div>
    </div>

    <div class="rate-card">
      <div class="rate-head">
        <div class="section-label">Drop Rates</div>
        <div v-if="totalSold != null" class="sold">{{ totalSold }} boxes sold</div>
      </div>

      <div v-for="r in rarities" :key="r.id" class="rate-row">
        <div class="rate-top">
          <span :style="{ color: r.color }" class="rate-name">{{ r.label }}</span>
          <span class="rate-pct">{{ r.pct }}% <span class="power">· power {{ r.powerMin }}–{{ r.powerMax }}</span></span>
        </div>
        <div class="rate-track">
          <div class="rate-fill" :style="{ width: r.pct + '%', background: r.color, boxShadow: `0 0 8px ${r.color}` }"></div>
        </div>
      </div>
    </div>

    <div class="rate-card">
      <div class="section-label" style="margin-bottom: 10px">Pity System</div>
      <div class="pity-row">
        <div class="pity-star">★</div>
        <span>
          After 30 consecutive non-Legendary opens, your next box is
          <span class="legendary">guaranteed Legendary</span>.
          The counter resets on any Legendary drop.
        </span>
      </div>
    </div>
  </section>
</template>

<script>
import { computed } from 'vue'
import { mistsToSui } from '../utils/format.js'

export default {
  name: 'BuySection',
  props: {
    buying:    { type: Boolean, default: false },
    paused:    { type: Boolean, default: false },
    priceMist: { type: [BigInt, Number, String], required: true },
    totalSold: { type: [String, Number], default: null },
    rarities:  { type: Array, required: true },
  },
  emits: ['buy'],
  setup(props) {
    const price = computed(() => String(Number(mistsToSui(props.priceMist))))
    return { price }
  },
}
</script>

<style scoped>
.section { display: flex; flex-direction: column; gap: 14px; }

.section-label {
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.15em;
  color: var(--muted);
  text-transform: uppercase;
}

/* ── Buy card ────────────────────────────────────── */
.buy-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 1.4rem 1.5rem;
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 10px;
  cursor: pointer;
  transition: border-color .15s, box-shadow .15s;
  position: relative;
  overflow: hidden;
}
.buy-card::before {
  content: '';
  position: absolute; top: 0; left: 0; right: 0; height: 2px;
  background: linear-gradient(90deg, transparent, var(--accent), transparent);
}
.buy-card:hover:not(.busy) {
  border-color: rgba(0, 255, 136, 0.3);
  box-shadow: 0 0 24px rgba(0, 255, 136, 0.08);
}
.buy-card.busy { cursor: default; }

.buy-left  { display: flex; align-items: center; gap: 1rem; }
.buy-icon  { font-size: 2.5rem; line-height: 1; }
.buy-title { font-family: var(--display); font-weight: 700; font-size: 1.2rem; letter-spacing: 0.04em; }
.buy-sub   { font-size: 0.78rem; color: var(--muted); }

.buy-right { display: flex; flex-direction: column; align-items: flex-end; gap: 10px; flex-shrink: 0; }

.buy-price {
  font-family: var(--display);
  font-size: 1.8rem; font-weight: 700; line-height: 1;
  color: var(--accent);
  text-shadow: 0 0 18px rgba(0, 255, 136, 0.25);
}
.price-unit { font-size: 0.8rem; color: var(--muted); text-shadow: none; }

.buy-btn {
  display: inline-flex; align-items: center; gap: 8px;
  background: var(--accent); color: #000;
  padding: 0.6rem 1.4rem;
  font-family: var(--display);
  font-size: 0.95rem; font-weight: 700;
  letter-spacing: 0.08em;
  border-radius: 3px;
  transition: all .15s;
}
.buy-btn:hover:not(:disabled) { background: #00ffaa; box-shadow: 0 4px 20px rgba(0, 255, 136, 0.3); }
.buy-btn:disabled { opacity: 0.6; }

/* ── Drop rate card ───────────────────────────────── */
.rate-card {
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 1.2rem 1.5rem;
}
.rate-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 14px; }
.sold { font-size: 0.75rem; color: var(--muted); }

.rate-row { margin-bottom: 12px; }
.rate-row:last-child { margin-bottom: 0; }
.rate-top { display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 5px; }
.rate-name { font-weight: 600; }
.rate-pct { color: var(--muted); }
.power { color: var(--faint); font-size: 0.78rem; }

.rate-track {
  height: 5px;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 10px;
  overflow: hidden;
}
.rate-fill { height: 100%; border-radius: 10px; transition: width .6s ease; }

/* ── Pity row ─────────────────────────────────────── */
.pity-row {
  display: flex; align-items: flex-start; gap: 0.75rem;
  font-size: 0.85rem; color: var(--muted); line-height: 1.5;
}
.pity-star {
  width: 20px; height: 20px; flex-shrink: 0;
  background: var(--accent-soft);
  border: 1px solid rgba(0, 255, 136, 0.2);
  border-radius: 3px;
  display: grid; place-items: center;
  font-size: 0.75rem; font-weight: 700; color: var(--accent);
}
.legendary { color: var(--legendary); font-weight: 600; }

@media (max-width: 520px) {
  .buy-card { flex-direction: column; align-items: stretch; }
  .buy-right { flex-direction: row; align-items: center; justify-content: space-between; }
  .power { display: none; }
}
</style>
