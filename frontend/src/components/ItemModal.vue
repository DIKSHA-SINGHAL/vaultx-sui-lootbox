<template>
  <div class="overlay" @click.self="$emit('close')">
    <div class="modal item-modal" role="dialog" aria-modal="true" :aria-label="picked.name">
      <div class="bar">
        <span class="bar-t">Item details</span>
        <button class="close" @click="$emit('close')" aria-label="Close">✕</button>
      </div>
      <ItemCard :item="item" size="large" />
      <dl class="kv">
        <div><dt>Rarity</dt><dd :style="{ color: rarity.color }">{{ rarity.label }}</dd></div>
        <div><dt>Power</dt><dd>⚡ {{ item.power }}</dd></div>
        <div><dt>From box</dt><dd class="mono">#{{ item.originBox }}</dd></div>
        <div><dt>Minted</dt><dd>{{ fmtDate(item.mintedAt) }}</dd></div>
        <div><dt>On-chain name</dt><dd>{{ item.name }}</dd></div>
        <div>
          <dt>Object</dt>
          <dd><a class="mono link" :href="explorerUrl" target="_blank" rel="noopener">{{ shortAddr(item.id) }} ↗</a></dd>
        </div>
      </dl>
    </div>
  </div>
</template>

<script>
import { computed, onMounted, onBeforeUnmount } from 'vue'
import { getRarity } from '../config/rarity.js'
import { pickItem }  from '../config/items.js'
import { fmtDate, shortAddr } from '../utils/format.js'
import { NETWORK }   from '../config/sui.js'
import ItemCard      from './ItemCard.vue'

export default {
  name: 'ItemModal',
  components: { ItemCard },
  props: { item: { type: Object, required: true } },
  emits: ['close'],
  setup(props, { emit }) {
    const rarity = computed(() => getRarity(props.item.rarity))
    const picked = computed(() => pickItem(props.item.rarity, props.item.id))
    const explorerUrl = computed(() => `https://suiscan.xyz/${NETWORK}/object/${props.item.id}`)

    const onKey = (e) => { if (e.key === 'Escape') emit('close') }
    onMounted(() => document.addEventListener('keydown', onKey))
    onBeforeUnmount(() => document.removeEventListener('keydown', onKey))

    return { rarity, picked, explorerUrl, fmtDate, shortAddr }
  },
}
</script>

<style scoped>
.item-modal { max-width: 360px; padding: 16px; }
.bar { display: flex; align-items: center; justify-content: space-between; margin: -2px 2px 12px; }
.bar-t {
  font-family: var(--display); font-weight: 700;
  font-size: 0.8rem; letter-spacing: 0.22em; text-transform: uppercase;
  color: var(--purple-hi);
}
.close {
  width: 32px; height: 32px; border-radius: 8px;
  display: grid; place-items: center;
  font-size: 0.95rem; line-height: 1;
  color: var(--body);
  background: var(--purple-soft);
  border: 1px solid var(--purple-line);
  transition: color .15s, background .15s, border-color .15s;
}
.close:hover { color: #fff; background: rgba(var(--purple-rgb), 0.3); border-color: var(--purple); }

.kv { margin-top: 14px; }
.kv > div {
  display: flex; justify-content: space-between; gap: 12px;
  padding: 9px 4px;
  border-bottom: 1px solid var(--line);
  font-size: 0.88rem;
}
.kv > div:last-child { border-bottom: none; }
.kv dt { color: var(--muted); }
.kv dd { text-align: right; color: var(--text); }
.link { color: var(--accent); text-decoration: none; }
.link:hover { text-decoration: underline; text-underline-offset: 3px; }
</style>
