<template>
  <header class="hud">
    <div class="inner">
      <button class="logo" type="button" title="Go to Buy Box" @click="$emit('home')">
        VAULTX <small>testnet</small>
      </button>

      <div class="right">
        <div class="chip pow" title="Total power of your NFTs">
          <span class="ic">⚡</span>
          <span class="tx"><span class="k">Power</span><span class="v">{{ power }}</span></span>
        </div>

        <div class="chip bal" title="Wallet balance">
          <span class="ic coin"></span>
          <span class="tx"><span class="k">Balance</span><span class="v">{{ balance ?? '—' }} <em>SUI</em></span></span>
        </div>

        <div class="account" ref="menuRoot">
          <button class="chip acc" @click="open = !open" :aria-expanded="open" aria-label="Account menu">
            <span class="live-dot"></span>
            <span class="addr mono">{{ shortAddr }}</span>
            <span class="chev">▾</span>
          </button>
          <div v-if="open" class="menu">
            <div class="menu-head">
              <span class="live-dot"></span>
              <div>
                <div class="mw">{{ walletName || 'Wallet' }}</div>
                <div class="ma mono">{{ shortAddr }}</div>
              </div>
            </div>
            <button class="mi" @click="copy"><span>⧉</span><b>{{ copied ? 'Copied' : 'Copy address' }}</b></button>
            <a class="mi" :href="explorerUrl" target="_blank" rel="noopener" @click="open = false"><span>↗</span><b>View on Suiscan</b></a>
            <button class="mi danger" @click="$emit('disconnect')"><span>⏻</span><b>Disconnect</b></button>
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
    power:      { type: Number, default: 0 },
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
    function onKey(e) { if (e.key === 'Escape') open.value = false }
    onMounted(() => { document.addEventListener('click', onDoc); document.addEventListener('keydown', onKey) })
    onBeforeUnmount(() => { document.removeEventListener('click', onDoc); document.removeEventListener('keydown', onKey) })

    return { open, copied, menuRoot, explorerUrl, copy }
  },
}
</script>

<style scoped>
.hud {
  position: sticky; top: 0; z-index: 50;
  background: linear-gradient(180deg, rgba(24, 16, 48, 0.95), rgba(24, 16, 48, 0.82));
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--purple-line);
}
.hud::after {
  content: ''; position: absolute; left: 0; right: 0; bottom: -1px; height: 1px;
  background: linear-gradient(90deg, transparent, var(--purple), var(--accent), var(--purple), transparent);
  opacity: .3;
}

.inner {
  max-width: 1180px;
  margin: 0 auto;
  padding: 12px 28px;
  display: flex; align-items: center; justify-content: space-between;
  gap: 12px;
}

.logo {
  display: flex; align-items: center; gap: 10px;
  font-family: var(--display);
  font-weight: 700;
  font-size: 1.6rem;
  letter-spacing: 0.28em;
  color: var(--accent);
  text-shadow: 0 0 7px rgba(var(--accent-rgb), 0.4), 0 0 20px rgba(var(--accent-rgb), 0.2);
  white-space: nowrap;
  transition: text-shadow .2s;
}
.logo:hover { text-shadow: 0 0 10px rgba(var(--accent-rgb), 0.55), 0 0 28px rgba(var(--accent-rgb), 0.3); }
.logo small {
  font-family: var(--sans);
  font-size: 0.58rem; font-weight: 600;
  letter-spacing: 0.15em; text-transform: uppercase;
  border: 1px solid rgba(var(--accent-rgb), 0.4);
  border-radius: 3px;
  padding: 2px 6px;
  text-shadow: none;
  background: var(--accent-soft);
}

.right { display: flex; align-items: center; gap: 8px; }

.chip {
  height: 44px;
  display: flex; align-items: center; gap: 10px;
  padding: 0 14px 0 10px;
  border-radius: 8px;
  background: rgba(46, 32, 86, 0.85);
  border: 1px solid var(--purple-line);
}
.ic {
  width: 26px; height: 26px; border-radius: 50%;
  display: grid; place-items: center;
  font-size: 0.85rem; flex-shrink: 0;
}
.tx { display: flex; flex-direction: column; line-height: 1.05; }
.k { font-size: 0.58rem; letter-spacing: 0.18em; color: var(--faint); text-transform: uppercase; }
.v { font-family: var(--display); font-weight: 700; font-size: 1.15rem; white-space: nowrap; }
.v em { font-style: normal; font-size: 0.8rem; color: var(--muted); letter-spacing: 0.06em; }

.pow { border-color: rgba(255, 176, 32, 0.3); }
.pow .ic { background: radial-gradient(circle at 35% 30%, #ffe7a8, #ffae00 60%, #8a5200); box-shadow: 0 0 5px rgba(255, 176, 32, 0.35); }
.pow .v { color: var(--legendary); text-shadow: 0 0 6px rgba(255, 176, 32, 0.3); }

.bal { border-color: rgba(var(--accent-rgb), 0.35); box-shadow: 0 0 10px rgba(var(--accent-rgb), 0.07), inset 0 0 12px rgba(var(--accent-rgb), 0.03); }
.coin { background: radial-gradient(circle at 35% 30%, var(--accent-pale), var(--accent-lo) 60%, color-mix(in srgb, var(--accent-lo) 45%, #000)); box-shadow: 0 0 6px rgba(var(--accent-rgb), 0.35); }
.bal .v { color: var(--accent); text-shadow: 0 0 6px rgba(var(--accent-rgb), 0.3); }

.account { position: relative; }
.acc { padding: 0 12px; cursor: pointer; transition: border-color .2s; }
.acc:hover, .acc[aria-expanded="true"] { border-color: var(--purple); background: rgba(var(--purple-rgb), 0.18); }
.addr { font-size: 0.8rem; color: var(--body); }
.chev { color: var(--faint); font-size: 0.7rem; transition: transform .2s; }
.acc[aria-expanded="true"] .chev { transform: rotate(180deg); }

.live-dot {
  width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0;
  background: var(--accent);
  box-shadow: 0 0 5px rgba(var(--accent-rgb), 0.5);
  animation: pulse 1.6s infinite;
}

.menu {
  position: absolute; right: 0; top: 52px;
  width: 232px;
  padding: 6px;
  border-radius: 10px;
  background: linear-gradient(160deg, #33265c, #21183d);
  border: 1px solid var(--purple-line);
  box-shadow: 0 16px 40px rgba(0,0,0,.5), 0 0 20px rgba(var(--purple-rgb), 0.12);
  box-shadow: 0 14px 40px rgba(0, 0, 0, 0.3), 0 0 7px rgba(var(--accent-rgb), 0.03);
  animation: rise .15s ease-out;
}
.menu-head { display: flex; gap: 10px; align-items: center; padding: 10px 10px 12px; border-bottom: 1px solid var(--line); margin-bottom: 4px; }
.mw { font-family: var(--display); font-weight: 700; letter-spacing: 0.08em; }
.ma { font-size: 0.75rem; color: var(--muted); }
.mi {
  display: flex; gap: 10px; align-items: center;
  width: 100%; padding: 10px;
  border-radius: 6px;
  text-decoration: none; text-align: left;
  color: var(--body); font-size: 0.88rem;
}
.mi span { width: 18px; text-align: center; color: var(--faint); }
.mi b { font-weight: 500; }
.mi:hover { background: var(--purple-soft); color: var(--purple-hi); }
.mi:hover span { color: var(--accent); }
.mi.danger, .mi.danger span { color: var(--danger); }
.mi.danger:hover { background: rgba(255, 80, 80, 0.08); color: #ff8a8a; }

@media (max-width: 720px) {
  .inner { padding: 10px 14px; }
  .logo { font-size: 1.25rem; letter-spacing: 0.22em; }
  .logo small, .k, .addr, .chev, .v em { display: none; }
  .chip { height: 38px; padding: 0 10px 0 7px; gap: 7px; }
  .ic { width: 22px; height: 22px; font-size: 0.72rem; }
  .v { font-size: 1rem; }
  .acc { width: 38px; padding: 0; justify-content: center; }
  .menu { width: 220px; right: -4px; }
}
@media (max-width: 360px) {
  .pow { display: none; }
}
</style>
