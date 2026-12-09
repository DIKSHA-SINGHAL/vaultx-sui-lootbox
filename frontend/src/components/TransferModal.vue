<template>
  <div class="overlay" @click.self="!busy && $emit('close')">
    <form class="modal panel" @submit.prevent="submit">
      <h2 class="title">Transfer Item</h2>
      <p class="sub">{{ picked.name }} <span class="mono">#{{ item.originBox }}</span> will leave your wallet. This can't be undone.</p>

      <label class="field">
        <span class="label">Recipient address</span>
        <input
          ref="input"
          v-model="recipient"
          type="text"
          class="input mono"
          placeholder="0x…"
          autocomplete="off"
          spellcheck="false"
          :disabled="busy"
        />
      </label>
      <p v-if="error" class="error">{{ error }}</p>

      <div class="actions">
        <button type="button" class="btn" :disabled="busy" @click="$emit('close')">Cancel</button>
        <button type="submit" class="btn btn-primary" :disabled="busy">
          <span v-if="busy" class="spinner"></span>
          {{ busy ? 'Confirm in wallet' : 'Transfer' }}
        </button>
      </div>
    </form>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { isValidSuiAddress, normalizeSuiAddress } from '@mysten/sui/utils'
import { pickItem } from '../config/items.js'

export default {
  name: 'TransferModal',
  props: {
    item:   { type: Object, required: true },
    self:   { type: String, default: '' },
    busy:   { type: Boolean, default: false },
  },
  emits: ['close', 'confirm'],
  setup(props, { emit }) {
    const recipient = ref('')
    const error = ref(null)
    const input = ref(null)
    const picked = computed(() => pickItem(props.item.rarity, props.item.id))

    onMounted(() => input.value?.focus())

    function submit() {
      const raw = recipient.value.trim()
      if (!/^0x[0-9a-fA-F]{1,64}$/.test(raw)) {
        error.value = 'That doesn\'t look like a Sui address (0x followed by hex).'
        return
      }
      const addr = normalizeSuiAddress(raw)
      if (!isValidSuiAddress(addr) || /^0x0+$/.test(addr)) {
        error.value = 'That address isn\'t valid.'
        return
      }
      if (props.self && addr === normalizeSuiAddress(props.self)) {
        error.value = 'That\'s your own address.'
        return
      }
      error.value = null
      emit('confirm', props.item, addr)
    }

    return { recipient, error, input, picked, submit }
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
  width: 100%; max-width: 400px;
  padding: 24px;
  animation: rise .15s ease-out;
}
.title { font-size: 1.05rem; font-weight: 600; margin-bottom: 6px; }
.sub { color: var(--muted); font-size: 0.875rem; margin-bottom: 20px; }

.field { display: block; }
.label { display: block; font-size: 0.8rem; color: var(--muted); margin-bottom: 6px; }
.input {
  width: 100%; height: 40px; padding: 0 12px;
  background: var(--bg);
  border: 1px solid var(--line-2);
  border-radius: var(--radius);
  font-size: 0.85rem;
}
.input:focus { outline: none; border-color: var(--muted); }

.error { color: var(--danger); font-size: 0.8rem; margin-top: 8px; }

.actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 22px; }
</style>
