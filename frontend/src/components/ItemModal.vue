<template>
  <div class="overlay" @click.self="$emit('close')">
    <div class="modal panel" role="dialog" aria-modal="true" :aria-label="picked.name">
      <button class="close" @click="$emit('close')" aria-label="Close">×</button>

      <ItemCard :item="item" size="large" />

      <dl class="kv">
        <div><dt>Rarity</dt><dd :style="{ color: rarity.color }">{{ rarity.label }}</dd></div>
        <div><dt>Power</dt><dd class="mono">{{ item.power }}</dd></div>
        <div><dt>From box</dt><dd class="mono">#{{ item.originBox }}</dd></div>
        <div><dt>Minted</dt><dd>{{ fmtDate(item.mintedAt) }}</dd></div>
        <div><dt>On-chain name</dt><dd>{{ item.name }}</dd></div>
        <div>
          <dt>Object</dt>
          <dd><a class="mono link" :href="explorerUrl" target="_blank" rel="noopener">{{ shortAddr(item.id) }}</a></dd>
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
.overlay {
  position: fixed; inset: 0; z-index: 200;
  background: rgba(10, 9, 8, 0.78);
  display: flex; align-items: center; justify-content: center;
  padding: 16px;
}
.modal {
  position: relative;
  width: 100%; max-width: 340px;
  max-height: calc(100vh - 32px); overflow-y: auto;
  padding: 16px;
  animation: rise .15s ease-out;
}
.close {
  position: absolute; top: 20px; right: 20px; z-index: 1;
  width: 28px; height: 28px; border-radius: 4px;
  font-size: 1.2rem; line-height: 1; color: var(--muted);
  background: var(--panel);
}
.close:hover { color: var(--text); }

.kv { margin-top: 14px; }
.kv > div {
  display: flex; justify-content: space-between; gap: 12px;
  padding: 8px 2px; border-bottom: 1px solid var(--line);
  font-size: 0.85rem;
}
.kv > div:last-child { border-bottom: none; }
.kv dt { color: var(--muted); }
.kv dd { text-align: right; }
.link { color: var(--text); text-decoration: underline; text-underline-offset: 3px; text-decoration-color: var(--line-2); }
</style>
