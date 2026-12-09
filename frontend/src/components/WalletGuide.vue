<!--
  WalletGuide.vue
  Step-by-step setup for someone who has never used a Sui wallet.
  `status` comes from useWallet: 'checking' | 'missing' | 'found' | 'needs-setup'
-->
<template>
  <section class="guide">
    <div v-if="status === 'needs-setup'" class="alert">
      <strong>{{ walletName || 'Your wallet' }} isn't ready yet.</strong>
      It's installed, but it has no wallet created yet or it's locked. Finish step 2 below, then click
      Connect again.
    </div>
    <div v-else-if="status === 'missing' && attempted" class="alert">
      <strong>No Sui wallet found in this browser.</strong> Start with step 1 below.
    </div>

    <ol class="steps">
      <li :class="stepClass(1)">
        <div class="marker">{{ done(1) ? '✓' : '1' }}</div>
        <div class="content">
          <h4>Install the Slush extension</h4>
          <p v-if="done(1)" class="muted">Found {{ walletName || 'a wallet' }} in this browser.</p>
          <template v-else>
            <p class="muted">
              Slush is a free wallet for Sui made by Mysten Labs. It works in Chrome, Brave, Edge
              and other Chromium browsers.
            </p>
            <p v-if="isMobile" class="note">
              You're on a phone. Browser extensions don't run here, so open this page on a computer.
            </p>
            <div class="row">
              <a class="btn btn-sm" href="https://slush.app" target="_blank" rel="noopener">Get Slush</a>
              <button class="btn btn-sm btn-quiet" @click="reload">I've installed it — reload</button>
            </div>
          </template>
        </div>
      </li>

      <li :class="stepClass(2)">
        <div class="marker">2</div>
        <div class="content">
          <h4>Create your wallet in Slush</h4>
          <p class="muted">
            Click the Slush icon in your browser toolbar (pin it from the puzzle-piece menu if you
            can't see it), then follow its prompts to create a new account.
          </p>
          <p class="muted">
            If it shows you a recovery phrase, write it down and keep it private. Anyone who has it
            controls the wallet. If you already have a wallet, just unlock it.
          </p>
        </div>
      </li>

      <li :class="stepClass(3)">
        <div class="marker">3</div>
        <div class="content">
          <h4>Switch to Testnet and get free test SUI</h4>
          <p class="muted">
            VaultX runs on Sui <em>testnet</em>, where SUI is free and has no real value. In Slush,
            open settings and change the network to Testnet. Then request test SUI from the faucet.
            One request is enough for several boxes.
          </p>
          <div class="row">
            <a class="btn btn-sm" href="https://faucet.sui.io" target="_blank" rel="noopener">Open Sui faucet</a>
          </div>
        </div>
      </li>

      <li :class="stepClass(4)">
        <div class="marker">4</div>
        <div class="content">
          <h4>Connect</h4>
          <p class="muted">
            Click <strong>Connect wallet</strong> above and approve in the popup. VaultX only sees
            your public address. It can't move anything without you approving each transaction.
          </p>
        </div>
      </li>
    </ol>
  </section>
</template>

<script>
export default {
  name: 'WalletGuide',
  props: {
    status:     { type: String,  default: 'checking' },
    walletName: { type: String,  default: '' },
    attempted:  { type: Boolean, default: false },   // user has clicked Connect at least once
  },
  setup(props) {
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)

    // Which step the user is most likely on
    const current = () => {
      if (props.status === 'missing') return 1
      if (props.status === 'needs-setup') return 2
      return 0
    }
    const done = (n) => n === 1 && (props.status === 'found' || props.status === 'needs-setup')
    const stepClass = (n) => ({ done: done(n), current: current() === n })
    const reload = () => window.location.reload()

    return { isMobile, done, stepClass, reload }
  },
}
</script>

<style scoped>
.guide {
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 18px 20px 6px;
  position: relative;
  overflow: hidden;
}
.guide::before {
  content: '';
  position: absolute; top: 0; left: 0; right: 0; height: 2px;
  background: linear-gradient(90deg, transparent, var(--accent), transparent);
}

.alert {
  border: 1px solid rgba(255, 170, 0, 0.35);
  background: rgba(255, 170, 0, 0.06);
  border-radius: var(--radius);
  padding: 12px 14px;
  font-size: 0.875rem;
  color: var(--muted);
  margin-bottom: 20px;
}
.alert strong { color: var(--text); font-weight: 600; }

.steps { list-style: none; }
.steps li:last-child { border-bottom: none; }
.steps li {
  display: grid;
  grid-template-columns: 28px 1fr;
  gap: 14px;
  padding: 16px 0;
  border-bottom: 1px solid var(--line);
}

.marker {
  width: 22px; height: 22px;
  border-radius: 3px;
  background: var(--accent-soft);
  border: 1px solid rgba(0, 255, 136, 0.2);
  display: grid; place-items: center;
  font-family: var(--display);
  font-weight: 700;
  font-size: 0.8rem;
  color: var(--accent);
  margin-top: 1px;
}
.current .marker { background: var(--accent); color: #000; box-shadow: var(--glow); }
.done .marker    { opacity: 0.7; }

h4 {
  font-family: var(--display);
  font-size: 1.02rem; font-weight: 700;
  letter-spacing: 0.04em;
  margin-bottom: 4px;
}
.done h4 { color: var(--muted); }
.muted { color: var(--muted); font-size: 0.875rem; }
.muted + .muted { margin-top: 6px; }
.note { font-size: 0.85rem; color: var(--legendary); margin-top: 8px; }
.muted strong, .muted em { color: var(--text); }
.row { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px; }
</style>
