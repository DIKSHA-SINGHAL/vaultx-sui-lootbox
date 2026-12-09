<template>
  <section>
    <!-- Opening / rolling -->
    <div v-if="stage === 'opening' || stage === 'rolling'" class="stage panel">
      <template v-if="stage === 'opening'">
        <div class="anim-box">📦</div>
        <p class="stage-text">Opening box... approve in your wallet</p>
      </template>
      <template v-else>
        <div class="roll">{{ String(displayRoll).padStart(2, '0') }}</div>
        <p class="stage-text">On-chain roll</p>
      </template>
    </div>

    <!-- Reveal -->
    <div v-else-if="stage === 'reveal' && revealedItem" class="reveal">
      <div class="reveal-card">
        <ItemCard :item="revealedItem" size="large" />
      </div>
      <div class="reveal-side">
        <div class="eyebrow">You got</div>
        <h2 class="page-title">{{ picked.name }}</h2>
        <dl class="kv">
          <div><dt>Rarity</dt><dd :style="{ color: rarity.color, fontWeight: 600 }">{{ rarity.label }}</dd></div>
          <div><dt>Power</dt><dd>⚡ {{ revealedItem.power }}</dd></div>
          <div v-if="finalRoll != null"><dt>Roll</dt><dd>{{ finalRoll }} / 99</dd></div>
        </dl>
        <p v-if="pityHit" class="pity-note">Pity rule kicked in — this one was guaranteed.</p>
        <div class="reveal-actions">
          <button v-if="lootBoxes.length" class="btn btn-primary" @click="$emit('dismiss')">
            Open next ({{ lootBoxes.length }} left)
          </button>
          <button v-else class="btn btn-primary" @click="$emit('dismiss')">Done</button>
          <button class="btn" @click="$emit('viewCollection')">See all items</button>
        </div>
      </div>
    </div>

    <!-- List -->
    <div v-else-if="lootBoxes.length">
      <div class="section-label">Unopened <span class="count-badge">{{ lootBoxes.length }}</span></div>
      <ul class="list">
        <li
          v-for="box in lootBoxes"
          :key="box.id"
          :class="['row', { disabled: opening }]"
          @click="!opening && $emit('open', box)"
        >
          <div class="row-left">
            <div class="num-badge">{{ box.boxNumber }}</div>
            <div>
              <div class="row-title">Box #{{ box.boxNumber }}</div>
              <div class="row-sub">{{ fmtDate(box.purchasedAt) }}</div>
            </div>
          </div>
          <div class="open-chip">{{ opening ? '...' : 'Open →' }}</div>
        </li>
      </ul>
    </div>
  </section>
</template>

<script>
import { computed } from 'vue'
import { fmtDate }   from '../utils/format.js'
import { getRarity } from '../config/rarity.js'
import { pickItem }  from '../config/items.js'
import ItemCard      from './ItemCard.vue'

export default {
  name: 'BoxesSection',
  components: { ItemCard },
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
    const picked = computed(() => props.revealedItem ? pickItem(props.revealedItem.rarity, props.revealedItem.id) : {})
    return { fmtDate, rarity, picked }
  },
}
</script>

<style scoped>
.section-label {
  font-size: 0.72rem; font-weight: 600;
  letter-spacing: 0.15em; text-transform: uppercase;
  color: var(--muted);
  display: flex; align-items: center; gap: 8px;
  margin-bottom: 12px;
}
.count-badge {
  background: var(--accent); color: #000;
  font-size: 0.6rem; font-weight: 700; letter-spacing: 0;
  padding: 1px 7px; border-radius: 999px;
}

.list { list-style: none; display: flex; flex-direction: column; gap: 8px; }
.row {
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 16px;
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 10px;
  cursor: pointer;
  transition: border-color .15s, box-shadow .15s;
}
.row:hover:not(.disabled) { border-color: var(--accent); box-shadow: 0 0 14px rgba(0, 255, 136, 0.08); }
.row.disabled { cursor: not-allowed; opacity: 0.5; }
.row-left { display: flex; align-items: center; gap: 12px; }
.num-badge {
  width: 36px; height: 36px; flex-shrink: 0;
  background: var(--accent-soft);
  border: 1px solid rgba(0, 255, 136, 0.2);
  border-radius: 8px;
  display: grid; place-items: center;
  font-family: var(--display); font-weight: 700; font-size: 0.9rem;
  color: var(--accent);
}
.row-title { font-family: var(--display); font-size: 1rem; font-weight: 700; letter-spacing: 0.03em; }
.row-sub { font-size: 0.72rem; color: var(--faint); }
.open-chip {
  padding: 6px 14px;
  border: 1px solid var(--line-2);
  border-radius: 6px;
  font-size: 0.78rem; font-weight: 600;
  color: var(--accent);
  transition: all .15s;
}
.row:hover:not(.disabled) .open-chip { border-color: var(--accent); background: var(--accent-soft); }

.stage {
  min-height: 260px;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 18px; padding: 32px; text-align: center;
}
.anim-box { font-size: 56px; animation: spinBox 0.6s linear infinite; }
@keyframes spinBox { from { transform: rotateY(0deg); } to { transform: rotateY(360deg); } }
.stage-text {
  color: var(--muted);
  font-size: 0.72rem; font-weight: 600;
  letter-spacing: 3px; text-transform: uppercase;
  animation: blink 1s ease-in-out infinite;
}
@keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
.roll {
  font-family: var(--display);
  font-size: 6rem; line-height: 1; font-weight: 700;
  color: var(--accent);
  text-shadow: 0 0 40px rgba(0, 255, 136, 0.45);
}

.reveal {
  display: grid;
  grid-template-columns: 240px 1fr;
  gap: 32px;
  align-items: start;
  animation: rise .25s ease-out;
}
.reveal-side { padding-top: 4px; }
.reveal-side .page-title { margin: 4px 0 18px; color: var(--accent); text-shadow: 0 0 24px rgba(0, 255, 136, 0.3); }

.kv { border-top: 1px solid var(--line); margin-bottom: 18px; }
.kv > div {
  display: flex; justify-content: space-between;
  padding: 9px 0; border-bottom: 1px solid var(--line);
  font-size: 0.9rem;
}
.kv dt { color: var(--muted); }

.pity-note { font-size: 0.85rem; color: var(--legendary); margin-bottom: 18px; }
.reveal-actions { display: flex; gap: 10px; flex-wrap: wrap; }

@media (max-width: 560px) {
  .reveal { grid-template-columns: 1fr; gap: 20px; }
  .reveal-card { max-width: 260px; }
}
</style>
