<template>
  <nav class="tabs" role="tablist">
    <button
      v-for="tab in tabs"
      :key="tab.id"
      role="tab"
      :aria-selected="activeTab === tab.id"
      :class="['tab', { active: activeTab === tab.id }]"
      @click="$emit('change', tab.id)"
    >
      {{ tab.label }}
      <span v-if="tab.count" class="count">{{ tab.count }}</span>
    </button>
  </nav>
</template>

<script>
import { computed } from 'vue'

export default {
  name: 'NavTabs',
  props: {
    activeTab: { type: String, required: true },
    boxCount:  { type: Number, default: 0 },
    nftCount:  { type: Number, default: 0 },
  },
  emits: ['change'],
  setup(props) {
    const tabs = computed(() => [
      { id: 'buy',      label: 'Buy Box' },
      { id: 'boxes',    label: 'Unopened', count: props.boxCount },
      { id: 'nfts',     label: 'My NFTs',  count: props.nftCount },
      { id: 'rulebook', label: 'Rulebook' },
    ])
    return { tabs }
  },
}
</script>

<style scoped>
.tabs {
  display: flex;
  border-bottom: 1px solid var(--line);
  margin: 20px 0 28px;
  overflow-x: auto;
  scrollbar-width: none;
}
.tabs::-webkit-scrollbar { display: none; }

.tab {
  padding: 0.7rem 1.1rem;
  font-size: 0.8rem;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
  white-space: nowrap;
  display: inline-flex; align-items: center; gap: 0.4rem;
  transition: color .15s, border-color .15s;
}
.tab:first-child { padding-left: 0.2rem; }
.tab:hover { color: var(--text); }
.tab.active { color: var(--accent); border-bottom-color: var(--accent); }

.count {
  display: inline-flex; align-items: center; justify-content: center;
  min-width: 18px; height: 16px; padding: 0 4px;
  background: var(--accent);
  color: #000;
  font-size: 0.62rem; font-weight: 700;
  border-radius: 10px;
}
</style>
