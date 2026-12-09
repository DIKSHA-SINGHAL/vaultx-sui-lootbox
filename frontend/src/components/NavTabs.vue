<!--
  NavTabs.vue
  Top tabs on desktop; a fixed bottom bar on phones (same tabs, same events).
-->
<template>
  <nav class="tabs" role="tablist" aria-label="Sections">
    <button
      v-for="tab in tabs"
      :key="tab.id"
      role="tab"
      :aria-selected="activeTab === tab.id"
      :class="['tab', { on: activeTab === tab.id }]"
      @click="$emit('change', tab.id)"
    >
      <span class="ico" aria-hidden="true"><VxIcon :name="tab.icon" :size="20" /></span>
      {{ tab.label }}
      <span v-if="tab.count" class="badge">{{ tab.count }}</span>
    </button>
  </nav>

  <nav class="bnav" aria-label="Sections">
    <button
      v-for="tab in tabs"
      :key="tab.id"
      :aria-current="activeTab === tab.id ? 'page' : undefined"
      :class="['bt', { on: activeTab === tab.id }]"
      @click="$emit('change', tab.id)"
    >
      <span class="ico" aria-hidden="true"><VxIcon :name="tab.icon" :size="20" /></span>
      {{ tab.short }}
      <span v-if="tab.count" class="badge">{{ tab.count }}</span>
    </button>
  </nav>
</template>

<script>
import { computed } from 'vue'
import VxIcon from './VxIcon.vue'

export default {
  name: 'NavTabs',
  components: { VxIcon },
  props: {
    activeTab: { type: String, required: true },
    boxCount:  { type: Number, default: 0 },
    nftCount:  { type: Number, default: 0 },
  },
  emits: ['change'],
  setup(props) {
    const tabs = computed(() => [
      { id: 'buy',      icon: 'crate', label: 'Buy box',  short: 'Buy' },
      { id: 'boxes',    icon: 'key', label: 'Unopened', short: 'Boxes', count: props.boxCount },
      { id: 'nfts',     icon: 'gem', label: 'My NFTs',  short: 'NFTs',  count: props.nftCount },
      { id: 'rulebook', icon: 'scroll', label: 'Rulebook', short: 'Rules' },
    ])
    return { tabs }
  },
}
</script>

<style scoped>
.tabs {
  display: flex; gap: 6px;
  padding-top: 16px;
  margin-bottom: 28px;
  border-bottom: 1px solid var(--line);
  overflow-x: auto;
  scrollbar-width: none;
}
.tabs::-webkit-scrollbar { display: none; }

.tab {
  position: relative;
  display: flex; align-items: center; gap: 9px;
  padding: 11px 20px;
  border-radius: 6px 6px 0 0;
  border: 1px solid transparent; border-bottom: 0;
  font-family: var(--display);
  font-weight: 700; font-size: 0.95rem;
  letter-spacing: 0.16em; text-transform: uppercase;
  color: var(--muted);
  white-space: nowrap;
  transition: color .2s;
}
.tab:hover { color: var(--purple-hi); background: var(--purple-soft); border-color: rgba(var(--purple-rgb), 0.25); }
.ico { display: grid; place-items: center; opacity: .75; transition: opacity .15s, transform .2s, filter .2s; }
.tab:hover .ico { opacity: 1; transform: translateY(-1px); }
.tab.on {
  color: var(--accent);
  background: linear-gradient(180deg, rgba(var(--accent-rgb), 0.08), rgba(var(--accent-rgb), 0.01));
  border-color: rgba(var(--accent-rgb), 0.3);
  text-shadow: 0 0 5px rgba(var(--accent-rgb), 0.35);
}
.tab.on .ico, .bt.on .ico { opacity: 1; filter: drop-shadow(0 0 5px rgba(var(--accent-rgb), 0.55)); }
.tab.on::after {
  content: ''; position: absolute; left: 10%; right: 10%; bottom: -1px; height: 2px;
  background: var(--accent);
  box-shadow: 0 0 7px rgba(var(--accent-rgb), 0.4), 0 0 13px rgba(var(--accent-rgb), 0.4);
}

.badge {
  min-width: 20px; height: 18px; padding: 0 6px;
  border-radius: 9px;
  display: grid; place-items: center;
  background: var(--accent);
  color: var(--accent-ink);
  font-family: var(--sans); font-size: 0.7rem; font-weight: 700;
  letter-spacing: 0;
  box-shadow: 0 0 5px rgba(var(--accent-rgb), 0.35);
}

.bnav { display: none; }

@media (max-width: 720px) {
  .tabs { display: none; }
  .bnav {
    display: grid; grid-template-columns: repeat(4, 1fr);
    position: fixed; left: 0; right: 0; bottom: 0; z-index: 60;
    padding: 8px 6px calc(10px + env(safe-area-inset-bottom));
    background: linear-gradient(0deg, rgba(24, 16, 48, 0.98), rgba(24, 16, 48, 0.92));
    backdrop-filter: blur(8px);
    border-top: 1px solid var(--purple-line);
  }
  .bnav::before {
    content: ''; position: absolute; left: 0; right: 0; top: -1px; height: 1px;
    background: linear-gradient(90deg, transparent, var(--accent), transparent);
    opacity: .3;
  }
  .bt {
    position: relative;
    display: flex; flex-direction: column; align-items: center; gap: 4px;
    padding: 6px 0;
    border-radius: 10px;
    font-family: var(--display); font-weight: 700;
    font-size: 0.7rem; letter-spacing: 0.08em; text-transform: uppercase;
    color: var(--muted);
  }
  .bt .ico { font-size: 1.3rem; opacity: .6; }
  .bt.on {
    color: var(--accent);
    text-shadow: 0 0 5px rgba(var(--accent-rgb), 0.35);
    background: radial-gradient(circle at 50% 30%, rgba(var(--accent-rgb), 0.09), transparent 70%);
  }
  .bt.on .ico { filter: drop-shadow(0 0 4px rgba(var(--accent-rgb), 0.4)); }
  .bt .badge { position: absolute; top: 0; right: calc(50% - 24px); transform: scale(.85); }
}
</style>
