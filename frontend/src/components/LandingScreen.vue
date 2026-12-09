<template>
  <div class="connect-screen">
    <div class="bg-grid"></div>
    <div class="bg-radial"></div>

    <div class="connect-inner">
      <div class="logo">VAULTX</div>
      <p class="sub">On-chain loot boxes. Verifiable randomness.</p>

      <button class="connect-btn" :disabled="connecting" @click="onConnect">
        <span v-if="connecting" class="spinner"></span>
        {{ connecting ? 'Connecting...' : '⬡ Connect Wallet' }}
      </button>

      <p v-if="connectError" class="err" role="alert">{{ connectError }}</p>
      <p class="footnote">No signup. Your wallet is your identity.</p>

      <div class="trust-row">
        <div class="badge"><div class="badge-dot"></div> Provably fair</div>
        <div class="badge"><div class="badge-dot"></div> On-chain random</div>
        <div class="badge"><div class="badge-dot"></div> Non-custodial</div>
      </div>

      <button v-if="!guideForced" class="guide-toggle" @click="guideOpen = !guideOpen">
        {{ guideOpen ? 'Hide setup steps' : 'First time? How to set up a wallet →' }}
      </button>

      <WalletGuide
        v-if="guideForced || guideOpen"
        class="guide"
        :status="walletStatus"
        :wallet-name="walletName"
        :attempted="attempted"
      />
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import WalletGuide from './WalletGuide.vue'

export default {
  name: 'LandingScreen',
  components: { WalletGuide },
  props: {
    connecting:   { type: Boolean, default: false },
    connectError: { type: String,  default: null },
    walletStatus: { type: String,  default: 'checking' },
    walletName:   { type: String,  default: '' },
  },
  emits: ['connect'],
  setup(props, { emit }) {
    const guideOpen = ref(false)
    const attempted = ref(false)

    // Open the guide on its own when we know something's missing
    const guideForced = computed(() =>
      props.walletStatus === 'needs-setup' ||
      (props.walletStatus === 'missing' && attempted.value))

    function onConnect() {
      attempted.value = true
      emit('connect')
    }

    return { guideOpen, attempted, guideForced, onConnect }
  },
}
</script>

<style scoped>
.connect-screen {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  background: var(--bg);
  padding: 48px 0;
}

.bg-grid {
  position: absolute; inset: 0;
  background-image:
    linear-gradient(rgba(0, 255, 136, 0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 255, 136, 0.04) 1px, transparent 1px);
  background-size: 40px 40px;
  mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black 30%, transparent 100%);
  -webkit-mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black 30%, transparent 100%);
  pointer-events: none;
}

.bg-radial {
  position: absolute; inset: 0;
  background: radial-gradient(ellipse 60% 50% at 50% 40%, rgba(0, 255, 136, 0.06) 0%, transparent 70%);
  pointer-events: none;
}

.connect-inner {
  position: relative;
  z-index: 1;
  text-align: center;
  padding: 2rem 1.25rem;
  width: 100%;
  max-width: 560px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.logo {
  font-family: var(--display);
  font-size: clamp(3rem, 10vw, 5.5rem);
  font-weight: 700;
  letter-spacing: 0.15em;
  color: var(--accent);
  text-shadow: 0 0 40px rgba(0, 255, 136, 0.4);
  margin-bottom: 0.25rem;
  animation: pulseGlow 3s ease-in-out infinite;
}

.sub {
  color: var(--muted);
  font-size: 1rem;
  letter-spacing: 0.05em;
  font-weight: 300;
  margin-bottom: 0.5rem;
}

.connect-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 10px;
  background: var(--accent);
  color: #000;
  border: 2px solid var(--accent);
  padding: 0.9rem 2.5rem;
  font-family: var(--display);
  font-size: 1.1rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  border-radius: 4px;
  transition: all 0.2s;
  margin-bottom: 0.5rem;
  min-width: 220px;
}
.connect-btn:hover:not(:disabled) {
  background: transparent;
  color: var(--accent);
  box-shadow: 0 0 30px rgba(0, 255, 136, 0.35), inset 0 0 20px rgba(0, 255, 136, 0.05);
  transform: translateY(-2px);
}
.connect-btn:active:not(:disabled) { transform: translateY(0); }
.connect-btn:disabled { opacity: 0.6; }

.footnote { font-size: 0.8rem; color: var(--muted); letter-spacing: 0.03em; }

.trust-row {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
  margin-top: 0.25rem;
}

.badge {
  display: flex; align-items: center; gap: 0.4rem;
  color: var(--muted); font-size: 0.78rem; letter-spacing: 0.08em;
  padding: 0.4rem 0.8rem;
  border: 1px solid var(--line-2);
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.02);
}

.badge-dot {
  width: 6px; height: 6px;
  background: var(--accent);
  border-radius: 50%;
  flex-shrink: 0;
}

.guide-toggle {
  margin-top: 0.75rem;
  color: var(--accent);
  font-size: 0.85rem;
  letter-spacing: 0.03em;
  opacity: 0.85;
}
.guide-toggle:hover { opacity: 1; text-decoration: underline; text-underline-offset: 3px; }

.guide {
  margin-top: 0.5rem;
  width: 100%;
  text-align: left;
  animation: rise .2s ease-out;
}

.err { font-size: 0.85rem; color: var(--danger); }
</style>
