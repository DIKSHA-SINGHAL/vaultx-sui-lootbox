<template>
  <CrateDefs />
  <AmbientFx />

  <div class="app-root">
    <div v-if="wallet.restoring.value && !wallet.connected.value" class="boot">
      <span class="spinner"></span>
    </div>

    <LandingScreen
      v-else-if="!wallet.connected.value"
      :connecting="wallet.connecting.value"
      :connect-error="wallet.connectError.value"
      :wallet-status="wallet.walletStatus.value"
      :wallet-name="wallet.detectedName.value"
      @connect="wallet.connect"
    />

    <Dashboard v-else :wallet="wallet" />
  </div>
</template>

<script>
import { useWallet }  from './composables/useWallet.js'
import LandingScreen  from './components/LandingScreen.vue'
import Dashboard      from './views/Dashboard.vue'
import CrateDefs      from './components/CrateDefs.vue'
import AmbientFx      from './components/AmbientFx.vue'

export default {
  name: 'App',
  components: { LandingScreen, Dashboard, CrateDefs, AmbientFx },
  setup() {
    return { wallet: useWallet() }
  },
}
</script>

<style>
.app-root { position: relative; z-index: 1; }
.boot {
  min-height: 100vh;
  display: grid; place-items: center;
  color: var(--accent);
}
</style>
