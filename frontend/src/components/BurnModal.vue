<template>
  <div class="overlay" @click.self="!busy && $emit('close')">
    <div class="modal burn" role="alertdialog" aria-modal="true" aria-labelledby="burn-title">
      <div class="head">
        <span class="flame" aria-hidden="true">🔥</span>
        <h3 id="burn-title">Burn this item?</h3>
      </div>

      <div class="preview">
        <ItemCard :item="item" size="large" />
      </div>

      <p class="warn">
        <b>{{ name }}</b> (Box #{{ item.originBox }}, ⚡ {{ item.power }}) will be destroyed on-chain.
        This can't be undone and you won't get SUI back.
      </p>

      <div class="actions">
        <button class="btn" :disabled="busy" @click="$emit('close')">Keep it</button>
        <button class="btn btn-burn" :disabled="busy" @click="$emit('confirm')">
          <span v-if="busy" class="spinner"></span>
          {{ busy ? 'Confirm in wallet' : 'Burn forever' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { computed, onMounted, onBeforeUnmount } from 'vue'
import { pickItem } from '../config/items.js'
import ItemCard from './ItemCard.vue'

export default {
  name: 'BurnModal',
  components: { ItemCard },
  props: {
    item: { type: Object,  required: true },
    busy: { type: Boolean, default: false },
  },
  emits: ['close', 'confirm'],
  setup(props, { emit }) {
    const name = computed(() => pickItem(props.item.rarity, props.item.id).name)
    const onKey = (e) => { if (e.key === 'Escape' && !props.busy) emit('close') }
    onMounted(() => document.addEventListener('keydown', onKey))
    onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
    return { name }
  },
}
</script>

<style scoped>
.burn {
  max-width: 400px;
  padding: 24px;
  border-color: rgba(255, 112, 112, 0.4);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55), 0 0 30px rgba(255, 90, 90, 0.1);
}
.head { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; }
.flame { font-size: 1.4rem; }
h3 { font-family: var(--display); font-size: 1.45rem; letter-spacing: 0.04em; }

.preview { width: 220px; margin: 0 auto; filter: saturate(.85); }

.warn { margin-top: 16px; color: var(--body); font-size: 0.9rem; line-height: 1.6; text-align: center; }
.warn b { color: var(--text); }

.actions { display: flex; gap: 10px; margin-top: 22px; }
.actions .btn { flex: 1; height: 46px; }
.btn-burn {
  color: #fff;
  border: 0;
  background: linear-gradient(180deg, #ff7a6b, #e0384a);
  box-shadow: 0 0 14px rgba(255, 80, 80, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.3);
}
.btn-burn:hover:not(:disabled) { color: #fff; background: linear-gradient(180deg, #ff8d7f, #ea4456); border: 0; }
.btn-burn .spinner { border-color: rgba(255, 255, 255, 0.35); border-top-color: #fff; }
</style>
