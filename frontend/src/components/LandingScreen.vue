<template>
  <div class="connect-screen">
    <div class="connect-inner">
      <div class="head">
        <h1 class="logo">VAULTX</h1>
        <p class="tagline">Crack the vault. Claim the legend.</p>
        <p class="pitch">Every crate hides one artefact. Will yours be Legendary?</p>
      </div>

      <div class="art">
        <CrateArt class="hero-crate" :size="cratePx" rings />
        <div class="previews" aria-hidden="true">
          <div v-for="p in previews" :key="p.key" class="mini" :style="{ '--c': p.color }">{{ p.emoji }}</div>
        </div>
        <div class="badges wide-only">
          <span v-for="b in badges" :key="b">{{ b }}</span>
        </div>
      </div>

      <div class="act">
        <button class="btn btn-primary btn-lg connect-btn" :disabled="connecting" @click="onConnect">
          <span v-if="connecting" class="spinner"></span>
          {{ connecting ? 'Connecting…' : '⬡ Connect wallet' }}
        </button>
        <p v-if="connectError" class="err" role="alert">{{ connectError }}</p>

        <button class="guide-toggle" @click="guideOpen = true">
          First time? How to set up a wallet →
        </button>

        <p class="fine">Free to play on testnet. Your wallet is your login.</p>
        <div class="badges narrow-only">
          <span v-for="b in badges" :key="b">{{ b }}</span>
        </div>
      </div>

    </div>

    <div v-if="guideOpen" class="overlay" @click.self="guideOpen = false">
      <div class="modal guide-modal" role="dialog" aria-modal="true" aria-labelledby="guide-title">
        <div class="gm-head">
          <div>
            <p class="eyebrow">4 quick steps</p>
            <h2 id="guide-title">Set up your wallet</h2>
          </div>
          <button class="gm-close" @click="guideOpen = false" aria-label="Close">✕</button>
        </div>
        <div class="gm-body">
          <WalletGuide :status="walletStatus" :wallet-name="walletName" :attempted="attempted" />
        </div>
        <div class="gm-foot">
          <button class="btn" @click="guideOpen = false">Close</button>
          <button class="btn btn-primary" :disabled="connecting" @click="connectFromGuide">
            <span v-if="connecting" class="spinner"></span>
            {{ connecting ? 'Connecting…' : 'Connect wallet' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import WalletGuide from './WalletGuide.vue'
import CrateArt from './CrateArt.vue'

export default {
  name: 'LandingScreen',
  components: { WalletGuide, CrateArt },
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

    const guideForced = computed(() =>
      props.walletStatus === 'needs-setup' ||
      (props.walletStatus === 'missing' && attempted.value))

    // Pop the guide open by itself when we know something's missing
    // Pop the guide open by itself when we know something's missing:
    // straight away if the wallet is installed-but-not-ready on load,
    // and after every failed Connect click (even if it was closed before)
    if (guideForced.value) guideOpen.value = true
    watch(() => props.connecting, (now, was) => { if (was && !now && guideForced.value) guideOpen.value = true })

    function onConnect() {
      attempted.value = true
      emit('connect')
      if (props.walletStatus === 'missing') guideOpen.value = true
    }
    function connectFromGuide() {
      onConnect()
    }

    const onKey = (e) => { if (e.key === 'Escape') guideOpen.value = false }
    onMounted(() => document.addEventListener('keydown', onKey))
    onBeforeUnmount(() => document.removeEventListener('keydown', onKey))

    const previews = [
      { key: 'common', emoji: '🗡️', color: 'var(--common)' },
      { key: 'rare',   emoji: '💎', color: 'var(--rare)' },
      { key: 'epic',   emoji: '🔮', color: 'var(--epic)' },
      { key: 'leg',    emoji: '⚡', color: 'var(--legendary)' },
    ]

    const narrow = ref(window.innerWidth < 600)
    const onResize = () => { narrow.value = window.innerWidth < 600 }
    onMounted(() => window.addEventListener('resize', onResize))
    onBeforeUnmount(() => window.removeEventListener('resize', onResize))
    const cratePx = computed(() => (narrow.value ? 150 : 230))

    const badges = ['4 rarity tiers', 'Power up to ⚡ 50', 'Trade or burn anytime']

    return { badges, guideOpen, attempted, onConnect, connectFromGuide, previews, cratePx }
  },
}
</script>

<style scoped>
.connect-screen {
  min-height: 100vh;
  display: flex; align-items: center; justify-content: center;
  padding: 32px 20px;
}

/* phone/tablet: one centred column (title, crate, actions) */
.connect-inner {
  width: 100%;
  max-width: 580px;
  display: grid;
  grid-template-areas: "head" "art" "act";
  justify-items: center;
  text-align: center;
}
.head { grid-area: head; }
.art  { grid-area: art; display: flex; flex-direction: column; align-items: center; }
.act  { grid-area: act; display: flex; flex-direction: column; align-items: center; }


.logo {
  font-family: var(--display);
  font-weight: 700;
  font-size: clamp(3.4rem, 12vw, 6.4rem);
  letter-spacing: 0.22em;
  padding-left: 0.22em;
  line-height: 1;
  color: var(--accent);
  text-shadow: 0 0 10px rgba(var(--accent-rgb), 0.45), 0 0 28px rgba(var(--accent-rgb), 0.25), 0 0 55px rgba(var(--accent-rgb), 0.12);
  animation: logoPulse 3s ease-in-out infinite;
}
@keyframes logoPulse {
  50% { text-shadow: 0 0 14px rgba(var(--accent-rgb), 0.5), 0 0 38px rgba(var(--accent-rgb), 0.3), 0 0 72px rgba(var(--accent-rgb), 0.17); }
}

.tagline {
  margin-top: 14px;
  font-family: var(--display);
  font-weight: 600;
  font-size: 1rem;
  letter-spacing: 0.35em;
  text-transform: uppercase;
  color: var(--purple-hi);
}

.hero-crate { margin: 26px 0 20px; animation: rise .45s ease-out both; }

.previews { display: flex; gap: 12px; margin-bottom: 26px; }
.mini {
  width: 60px; height: 76px;
  border-radius: 9px;
  display: grid; place-items: center;
  font-size: 1.75rem;
  border: 1px solid var(--c);
  background: radial-gradient(circle at 50% 45%, color-mix(in srgb, var(--c) 22%, transparent), #1a1233 70%);
  box-shadow: 0 0 9px color-mix(in srgb, var(--c) 25%, transparent);
  animation: bob 3s ease-in-out infinite;
}
.mini:nth-child(2) { animation-delay: .3s; }
.mini:nth-child(3) { animation-delay: .6s; }
.mini:nth-child(4) { animation-delay: .9s; }

.connect-btn { min-width: 290px; }

.err {
  margin-top: 14px;
  max-width: 420px;
  font-size: 0.88rem;
  color: var(--danger);
}
.fine { margin-top: 18px; font-size: 0.9rem; color: var(--muted); }

.badges { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; margin-top: 14px; }
.badges span {
  display: flex; align-items: center; gap: 8px;
  padding: 8px 14px;
  border-radius: 6px;
  border: 1px solid var(--purple-line);
  background: var(--purple-soft);
  font-size: 0.85rem;
  color: var(--body);
}
.badges span::before {
  content: '';
  width: 6px; height: 6px; border-radius: 50%;
  background: var(--purple-hi);
  box-shadow: 0 0 5px rgba(var(--purple-rgb), 0.7);
}

.guide-toggle {
  margin-top: 16px;
  font-weight: 600;
  color: var(--accent);
  font-size: 0.92rem;
  text-shadow: 0 0 6px rgba(var(--accent-rgb), 0.2);
}
.guide-toggle:hover { text-decoration: underline; text-underline-offset: 4px; }

.guide-modal { max-width: 620px; padding: 0; display: flex; flex-direction: column; overflow: hidden; }
.gm-head {
  display: flex; justify-content: space-between; align-items: flex-start; gap: 12px;
  padding: 20px 22px 14px;
  border-bottom: 1px solid var(--line);
  background: linear-gradient(180deg, rgba(var(--purple-rgb), 0.14), transparent);
}
.gm-head h2 { font-family: var(--display); font-size: 1.55rem; letter-spacing: 0.04em; margin-top: 2px; }
.gm-close {
  width: 32px; height: 32px; border-radius: 8px; flex-shrink: 0;
  display: grid; place-items: center;
  color: var(--body);
  background: var(--purple-soft);
  border: 1px solid var(--purple-line);
}
.gm-close:hover { color: #fff; background: rgba(var(--purple-rgb), 0.3); }
.gm-body { flex: 1; min-height: 0; padding: 14px 22px 10px; overflow-y: auto; text-align: left; }
.gm-foot {
  display: flex; justify-content: flex-end; gap: 10px;
  padding: 14px 22px 18px;
  border-top: 1px solid var(--line);
}

.pitch {
  margin-top: 14px;
  max-width: 470px;
  font-size: 1rem;
  line-height: 1.65;
  color: var(--body);
}

/* desktop: copy + actions on the left, crate (+ badges) on the right, all on one screen */
@media (min-width: 900px) {
  .connect-inner {
    max-width: 1060px;
    grid-template-columns: 1fr auto;
    grid-template-areas: "head art" "act art";
    align-items: center;
    justify-items: start;
    column-gap: 48px;
    text-align: left;
  }
  .head { align-self: end; }
  .act  { align-self: start; align-items: flex-start; margin-top: 32px; }
  .art  { justify-self: center; }
  .logo { padding-left: 0; font-size: clamp(5rem, 8vw, 7.4rem); }
  .tagline { font-size: 1.1rem; margin-top: 18px; }
  .pitch { font-size: 1.18rem; margin-top: 12px; max-width: 520px; }
  .hero-crate { margin-top: 0; }
  .previews { margin-bottom: 18px; }
  .connect-btn { min-width: 320px; }
  .badges.narrow-only { display: none; }
  .badges.wide-only { margin-top: 0; }
}

@media (max-width: 899px) {
  .pitch { margin-left: auto; margin-right: auto; }
  .badges.wide-only { display: none; }
}


@media (max-width: 600px) {
  .tagline { font-size: 0.8rem; letter-spacing: 0.2em; }
  .pitch { margin-top: 14px; font-size: 0.9rem; line-height: 1.6; color: var(--muted); }
  .mini { width: 52px; height: 66px; font-size: 1.5rem; }
  .connect-btn { width: 100%; min-width: 0; }
  .badges span { font-size: 0.8rem; padding: 7px 11px; }
}
</style>
