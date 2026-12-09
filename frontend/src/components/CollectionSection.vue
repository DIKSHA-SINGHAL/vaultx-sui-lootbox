<template>
  <section v-if="gameItems.length">
    <div class="filters">
      <button
        v-for="f in filters"
        :key="f.id"
        :class="['chip', { on: filter === f.id }]"
        @click="filter = f.id"
      >
        {{ f.label }} <span class="mono">{{ f.count }}</span>
      </button>
    </div>

    <div class="grid">
      <ItemCard
        v-for="item in shown"
        :key="item.id"
        :item="item"
        size="mini"
        clickable
        @click="$emit('view-item', $event)"
        @click-transfer="$emit('transfer', $event)"
        @click-burn="$emit('burn', $event)"
      />
    </div>
  </section>
</template>

<script>
import { ref, computed } from 'vue'
import { RARITIES } from '../config/rarity.js'
import ItemCard from './ItemCard.vue'

export default {
  name: 'CollectionSection',
  components: { ItemCard },
  props: {
    gameItems: { type: Array, required: true },
  },
  emits: ['transfer', 'burn', 'view-item'],
  setup(props) {
    const filter = ref('all')

    const filters = computed(() => [
      { id: 'all', label: 'All', count: props.gameItems.length },
      ...RARITIES
        .map(r => ({ id: r.id, label: r.label, count: props.gameItems.filter(i => i.rarity === r.id).length }))
        .filter(f => f.count > 0),
    ])

    const shown = computed(() =>
      filter.value === 'all' ? props.gameItems : props.gameItems.filter(i => i.rarity === filter.value))

    return { filter, filters, shown }
  },
}
</script>

<style scoped>
.filters { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 18px; }
.chip {
  height: 30px; padding: 0 12px;
  border: 1px solid var(--line);
  border-radius: 999px;
  font-size: 0.8rem; color: var(--muted);
}
.chip .mono { color: var(--faint); margin-left: 2px; }
.chip:hover { border-color: var(--accent-line); color: var(--text); }
.chip.on { border-color: var(--accent); color: var(--accent); background: var(--accent-soft); }

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 12px;
}
@media (max-width: 400px) {
  .grid { grid-template-columns: 1fr 1fr; gap: 8px; }
}
</style>
