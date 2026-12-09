<template>
  <section v-if="gameItems.length">
    <div class="top">
      <div class="stats">
        <div class="st"><div class="k">Items</div><div class="v">{{ gameItems.length }}</div></div>
        <div class="st"><div class="k">Total power</div><div class="v pow">⚡ {{ totalPower }}</div></div>
        <div class="st"><div class="k">Best pull</div><div class="v" :style="{ color: best.color }">{{ best.label }}</div></div>
      </div>

      <div class="filters" role="group" aria-label="Filter by rarity">
        <button
          v-for="f in filters"
          :key="f.id"
          :class="['f', { on: filter === f.id }]"
          @click="filter = f.id"
        >
          <i v-if="f.color" :style="{ background: f.color }"></i>
          {{ f.label }} <span class="n">{{ f.count }}</span>
        </button>
      </div>
    </div>

    <div class="cards">
      <ItemCard
        v-for="item in shown"
        :key="item.id"
        :item="item"
        size="grid"
        clickable
        @click="$emit('view-item', $event)"
        @click-transfer="$emit('transfer', $event)"
        @click-burn="$emit('burn', $event)"
      />
    </div>
  </section>
</template>

<script>
import { ref, computed, watch } from 'vue'
import { RARITIES, getRarity } from '../config/rarity.js'
import ItemCard from './ItemCard.vue'

export default {
  name: 'CollectionSection',
  components: { ItemCard },
  props: {
    gameItems:  { type: Array,  required: true },
    totalPower: { type: Number, default: 0 },
  },
  emits: ['transfer', 'burn', 'view-item'],
  setup(props) {
    const filter = ref('all')

    const filters = computed(() => [
      { id: 'all', label: 'All', count: props.gameItems.length },
      ...RARITIES
        .map(r => ({ id: r.id, label: r.label, color: r.color, count: props.gameItems.filter(i => i.rarity === r.id).length }))
        .filter(f => f.count > 0),
    ])

    // If the filtered tier disappears (burned / transferred), fall back to All
    watch(filters, (fs) => { if (!fs.some(f => f.id === filter.value)) filter.value = 'all' })

    const shown = computed(() =>
      filter.value === 'all' ? props.gameItems : props.gameItems.filter(i => i.rarity === filter.value))

    const best = computed(() => getRarity(Math.max(...props.gameItems.map(i => i.rarity))))

    return { filter, filters, shown, best }
  },
}
</script>

<style scoped>
.top { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-bottom: 22px; }

.stats { display: flex; gap: 12px; }
.st {
  min-width: 120px;
  padding: 12px 18px;
  border-radius: 10px;
  background: linear-gradient(160deg, rgba(var(--purple-rgb), 0.16), rgba(58, 40, 110, 0.4));
  border: 1px solid var(--purple-line);
}
.k { font-size: 0.62rem; letter-spacing: 0.2em; color: var(--faint); text-transform: uppercase; }
.v { margin-top: 2px; font-family: var(--display); font-weight: 700; font-size: 1.6rem; white-space: nowrap; }
.v.pow { color: var(--legendary); text-shadow: 0 0 5px rgba(255, 176, 32, 0.25); }

.filters { display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; }
.filters::-webkit-scrollbar { display: none; }
.f {
  flex-shrink: 0;
  display: flex; align-items: center; gap: 8px;
  padding: 8px 14px;
  border-radius: 20px;
  border: 1px solid var(--line);
  font-family: var(--display); font-weight: 700;
  font-size: 0.85rem; letter-spacing: 0.12em;
  color: var(--muted);
  transition: color .15s, border-color .15s;
}
.f:hover { color: var(--purple-hi); border-color: var(--purple-line); background: var(--purple-soft); }
.f i { width: 8px; height: 8px; border-radius: 50%; }
.f .n { color: var(--faint); font-family: var(--sans); font-weight: 600; letter-spacing: 0; }
.f.on { color: var(--accent); border-color: var(--accent); background: var(--accent-soft); box-shadow: 0 0 8px rgba(var(--accent-rgb), 0.15); }
.f.on .n { color: var(--accent); }

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 24px;
  perspective: 900px;
}

@media (max-width: 720px) {
  .stats { width: 100%; }
  .st { flex: 1; min-width: 0; padding: 10px 12px; }
  .k { letter-spacing: 0.1em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .v { font-size: 1.2rem; }
  .cards { grid-template-columns: 1fr 1fr; gap: 12px; }
}
</style>
