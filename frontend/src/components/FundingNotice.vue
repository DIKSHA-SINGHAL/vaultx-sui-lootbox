<!--
  FundingNotice.vue
  Shown in the shop when the connected wallet can't afford a box yet.
-->
<template>
  <div class="notice panel">
    <span class="ic" aria-hidden="true">!</span>
    <h3>{{ empty ? 'Your wallet has no test SUI yet' : 'Not quite enough test SUI' }}</h3>
    <p class="muted">
      A box costs {{ price }} SUI plus a little gas, so you need about {{ needed }} SUI.
      You have {{ balance }}. Test SUI is free:
    </p>

    <ol>
      <li>Make sure Slush is set to <strong>Testnet</strong> (Slush settings → Network).</li>
      <li>
        Copy your address and paste it into the Sui faucet.
        <div class="addr-row">
          <code class="addr">{{ address }}</code>
          <button class="btn btn-sm" @click="copy">{{ copied ? 'Copied' : 'Copy' }}</button>
        </div>
      </li>
      <li>Wait a few seconds, then refresh your balance.</li>
    </ol>

    <div class="row">
      <a class="btn btn-primary btn-sm" href="https://faucet.sui.io" target="_blank" rel="noopener">Open Sui faucet</a>
      <button class="btn btn-sm" :disabled="refreshing" @click="refresh">
        <span v-if="refreshing" class="spinner"></span>
        Refresh balance
      </button>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'

export default {
  name: 'FundingNotice',
  props: {
    address: { type: String, required: true },
    balance: { type: String, required: true },
    price:   { type: String, required: true },
    needed:  { type: String, required: true },
    onRefresh: { type: Function, required: true },   // returns a promise
  },
  setup(props) {
    const copied = ref(false)
    const refreshing = ref(false)
    const empty = computed(() => Number(props.balance) === 0)

    async function copy() {
      try {
        await navigator.clipboard.writeText(props.address)
        copied.value = true
        setTimeout(() => { copied.value = false }, 1500)
      } catch {}
    }

    async function refresh() {
      refreshing.value = true
      try { await props.onRefresh() } finally { refreshing.value = false }
    }

    return { copied, refreshing, empty, copy, refresh }
  },
}
</script>

<style scoped>
.notice {
  position: relative;
  max-width: 980px;
  margin: 10px auto 22px;
  padding: 22px 24px 22px 66px;
  border-color: rgba(255, 176, 32, 0.35);
  background: linear-gradient(160deg, rgba(56, 44, 40, 0.55), rgba(28, 19, 54, 0.92));
}
.ic {
  position: absolute; left: 22px; top: 22px;
  width: 28px; height: 28px; border-radius: 50%;
  display: grid; place-items: center;
  font-family: var(--display); font-weight: 700;
  color: #3a2400; background: var(--legendary);
}
h3 { font-family: var(--display); font-size: 1.25rem; letter-spacing: 0.04em; margin-bottom: 6px; }
.muted { color: var(--body); font-size: 0.9rem; }
ol { margin: 14px 0 0 18px; color: var(--body); font-size: 0.9rem; }
li { padding: 4px 0; }
li strong { color: var(--text); font-weight: 600; }
.addr-row { display: flex; align-items: center; gap: 8px; margin-top: 8px; }
.addr {
  flex: 1; min-width: 0;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  font-family: var(--mono); font-size: 0.8rem;
  background: rgba(14, 9, 32, 0.6);
  border: 1px solid var(--line);
  border-radius: 6px;
  padding: 7px 10px;
  color: var(--text);
}
.row { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 18px; }
@media (max-width: 720px) {
  .notice { padding: 20px 18px; }
  .ic { position: static; margin-bottom: 10px; }
}
</style>
