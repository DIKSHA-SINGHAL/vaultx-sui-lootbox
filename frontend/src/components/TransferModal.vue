<template>
  <div class="overlay" @click.self="!busy && $emit('close')">
    <form class="modal transfer" @submit.prevent="submit">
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
.transfer { max-width: 420px; padding: 26px; }
.title {
  font-family: var(--display); font-weight: 700;
  font-size: 1.4rem; letter-spacing: 0.06em;
  margin-bottom: 6px;
}
.sub { color: var(--body); font-size: 0.9rem; margin-bottom: 22px; }
.sub .mono { color: var(--muted); }
.field { display: block; }
.label {
  display: block; margin-bottom: 8px;
  font-size: 0.65rem; letter-spacing: 0.2em; text-transform: uppercase;
  color: var(--faint);
}
.input {
  width: 100%; height: 46px; padding: 0 14px;
  background: rgba(14, 9, 32, 0.6);
  border: 1px solid var(--line-2);
  border-radius: 8px;
  font-size: 0.85rem;
  transition: border-color .15s, box-shadow .15s;
}
.input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px rgba(var(--accent-rgb), 0.12); }
.error { color: var(--danger); font-size: 0.82rem; margin-top: 8px; }
.actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 24px; }
@media (max-width: 480px) {
  .actions { flex-direction: column-reverse; }
  .actions .btn { width: 100%; }
}
</style>
