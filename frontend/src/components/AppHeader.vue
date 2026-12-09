<template>
  <header class="header">
    <div class="inner">
      <button class="logo" type="button" title="Go to Buy Box" @click="$emit('home')">VAULTX <span class="net">testnet</span></button>

      <div class="right">
        <div class="pill balance">
          <span class="balance-num">{{ balance ?? '—' }}</span>
          <span class="unit">SUI</span>
        </div>

        <div class="account" ref="menuRoot">
          <button class="pill addr" @click="open = !open" :aria-expanded="open">
            <span class="live-dot"></span>
            <span class="mono">{{ shortAddr }}</span>
          </button>
          <div v-if="open" class="menu panel">
            <div class="menu-meta">{{ walletName }}</div>
            <button class="menu-item" @click="copy">{{ copied ? 'Copied' : 'Copy address' }}</button>
            <a class="menu-item" :href="explorerUrl" target="_blank" rel="noopener">View on Suiscan</a>
            <button class="menu-item danger" @click="$emit('disconnect')">Disconnect</button>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { NETWORK } from '../config/sui.js'

export default {
  name: 'AppHeader',
  props: {
    shortAddr:  { type: String, required: true },
    address:    { type: String, required: true },
    balance:    { type: String, default: null },
    walletName: { type: String, default: '' },
  },
  emits: ['home', 'disconnect'],
  setup(props) {
    const open = ref(false)
    const copied = ref(false)
    const menuRoot = ref(null)

    const explorerUrl = computed(() => `https://suiscan.xyz/${NETWORK}/account/${props.address}`)

    async function copy() {
      try {
        await navigator.clipboard.writeText(props.address)
        copied.value = true
        setTimeout(() => { copied.value = false }, 1200)
      } catch {}
    }

    function onDoc(e) {
      if (open.value && menuRoot.value && !menuRoot.value.contains(e.target)) open.value = false
    }
    onMounted(() => document.addEventListener('click', onDoc))
    onBeforeUnmount(() => document.removeEventListener('click', onDoc))

    return { open, copied, menuRoot, explorerUrl, copy }
  },
}
</script>

<style scoped>
.header {
  position: sticky; top: 0; z-index: 50;
  background: #0f0f1a;
  border-bottom: 1px solid var(--line);
}

.inner {
  max-width: 760px;
  margin: 0 auto;
  height: 56px;
  padding: 0 20px;
  display: flex; align-items: center; justify-content: space-between;
  gap: 10px;
}

.logo {
  font-family: var(--display);
  font-size: 1.15rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  color: var(--accent);
  text-shadow: 0 0 20px rgba(0, 255, 136, 0.3);
  white-space: nowrap;
  background: none; border: 0; padding: 0;
  cursor: pointer;
  transition: text-shadow .2s;
}
.logo:hover { text-shadow: 0 0 28px rgba(0, 255, 136, 0.6); }
.net {
  font-family: var(--sans);
  font-weight: 500; font-size: 0.62rem;
  letter-spacing: 0.12em; text-transform: uppercase;
  color: var(--muted); text-shadow: none;
  border: 1px solid var(--line-2);
  border-radius: 3px;
  padding: 1px 5px;
  margin-left: 6px;
  vertical-align: 3px;
}

.right { display: flex; align-items: center; gap: 0.5rem; }

.pill {
  height: 32px; padding: 0 0.8rem;
  display: inline-flex; align-items: center; gap: 0.45rem;
  background: var(--panel);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  transition: border-color .2s;
}

.balance { border-color: rgba(0, 255, 136, 0.15); }
.balance-num {
  color: var(--accent);
  font-family: var(--display);
  font-size: 1rem; font-weight: 600;
  line-height: 1;
}
.unit { color: var(--muted); font-size: 0.68rem; letter-spacing: 0.08em; }

.addr { color: var(--muted); font-size: 0.75rem; }
.addr:hover { border-color: rgba(0, 255, 136, 0.3); }
.live-dot {
  width: 7px; height: 7px;
  background: var(--accent);
  border-radius: 50%;
  flex-shrink: 0;
  animation: dotPulse 2s ease-in-out infinite;
}

@media (max-width: 420px) {
  .net { display: none; }
}

.account { position: relative; }

.menu {
  position: absolute; right: 0; top: 40px;
  min-width: 190px;
  padding: 6px;
  display: flex; flex-direction: column;
  animation: rise .12s ease-out;
}
.menu-meta { font-size: 0.75rem; color: var(--faint); padding: 6px 10px 8px; }
.menu-item {
  text-align: left; text-decoration: none;
  padding: 8px 10px; border-radius: 4px;
  font-size: 0.85rem;
}
.menu-item:hover { background: var(--panel-2); color: var(--accent); }
.menu-item.danger { color: var(--danger); }
</style>
