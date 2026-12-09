<template>
  <div class="dashboard">
    <AppHeader
      :short-addr="wallet.shortAddrDisplay.value"
      :address="wallet.address.value"
      :balance="wallet.balance.value"
      :wallet-name="wallet.walletName.value"
      :power="totalPower"
      @home="goHome"
      @disconnect="wallet.disconnect"
    />

    <main class="main">
      <NavTabs
        :active-tab="activeTab"
        :box-count="inv.lootBoxes.value.length"
        :nft-count="inv.gameItems.value.length"
        @change="switchTab"
      />

      <div v-if="inv.loadError.value" class="banner">
        Couldn't load your inventory: {{ inv.loadError.value }}
        <button class="btn btn-sm" @click="refresh">Try again</button>
      </div>

      <div v-show="activeTab === 'buy'" class="page">
        <FundingNotice
          v-if="needsFunds"
          :address="wallet.address.value"
          :balance="wallet.balance.value"
          :price="mistsToSui(inv.priceMist.value).replace(/\.?0+$/, '')"
          :needed="mistsToSui(neededMist).replace(/\.?0+$/, '')"
          :on-refresh="wallet.refreshBalance"
        />
        <BuySection
          :buying="game.buying.value"
          :paused="inv.paused.value"
          :price-mist="inv.priceMist.value"
          @buy="buy"
        />
      </div>

      <div v-show="activeTab === 'boxes'" class="page">
        <BoxesSection
          :loot-boxes="inv.lootBoxes.value"
          :stage="game.stage.value"
          :opening="game.opening.value"
          :display-roll="game.displayRoll.value"
          :final-roll="game.finalRoll.value"
          :pity-hit="game.pityHit.value"
          :revealed-item="game.revealedItem.value"
          @open="game.handleOpen"
          @dismiss="game.resetStage"
          @view-collection="switchTab('nfts')"
        />
        <EmptyState
          v-if="showEmpty('boxes')"
          title="No unopened boxes"
          text="Buy a box and it will wait here until you open it."
          action="Buy a box"
          crate
          @action="switchTab('buy')"
        />
      </div>

      <div v-show="activeTab === 'nfts'" class="page">
        <CollectionSection
          :game-items="inv.gameItems.value"
          :total-power="totalPower"
          @transfer="transferTarget = $event"
          @burn="burnTarget = $event"
          @view-item="viewingItem = $event"
        />
        <EmptyState
          v-if="showEmpty('nfts')"
          title="Nothing here yet"
          :text="inv.lootBoxes.value.length ? 'You have boxes waiting to be opened.' : 'Buy a box and open it to get your first item.'"
          :action="inv.lootBoxes.value.length ? 'Open a box' : 'Buy a box'"
          @action="switchTab(inv.lootBoxes.value.length ? 'boxes' : 'buy')"
        />
      </div>

      <div v-show="activeTab === 'rulebook'" class="page">
        <RulesTab />
      </div>

      <div v-if="inv.loadingInv.value && !inv.loaded.value" class="loading">
        <span class="spinner"></span> Loading your wallet…
      </div>
    </main>

    <ItemModal v-if="viewingItem" :item="viewingItem" @close="viewingItem = null" />

    <TransferModal
      v-if="transferTarget"
      :item="transferTarget"
      :self="wallet.address.value"
      :busy="transferring"
      @close="transferTarget = null"
      @confirm="transfer"
    />

    <BurnModal
      v-if="burnTarget"
      :item="burnTarget"
      :busy="burning"
      @close="burnTarget = null"
      @confirm="burn"
    />

    <ToastNotification v-if="ui.toast.value" :toast="ui.toast.value" />
  </div>
</template>

<script>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { RARITIES }       from '../config/rarity.js'
import { GAS_BUFFER_MIST, EXPLORER_TX } from '../config/sui.js'
import { pickItem }       from '../config/items.js'
import { useInventory }   from '../composables/useInventory.js'
import { useGameFlow, readable } from '../composables/useGameFlow.js'
import { useToast }       from '../composables/useToast.js'
import { transferItem, burnItem } from '../services/game.js'
import { mistsToSui }     from '../utils/format.js'

import AppHeader         from '../components/AppHeader.vue'
import NavTabs           from '../components/NavTabs.vue'
import BuySection        from '../components/BuySection.vue'
import BoxesSection      from '../components/BoxesSection.vue'
import CollectionSection from '../components/CollectionSection.vue'
import RulesTab          from '../components/RulesTab.vue'
import ItemModal         from '../components/ItemModal.vue'
import TransferModal     from '../components/TransferModal.vue'
import ToastNotification from '../components/ToastNotification.vue'
import EmptyState        from '../components/EmptyState.vue'
import FundingNotice     from '../components/FundingNotice.vue'
import BurnModal         from '../components/BurnModal.vue'

export default {
  name: 'Dashboard',
  components: {
    AppHeader, NavTabs, BuySection, BoxesSection, CollectionSection,
    RulesTab, ItemModal, TransferModal, ToastNotification, EmptyState, FundingNotice, BurnModal,
  },
  props: {
    wallet: { type: Object, required: true },
  },

  setup(props) {
    const w = props.wallet
    const activeTab      = ref('buy')
    const viewingItem    = ref(null)
    const transferTarget = ref(null)
    const transferring   = ref(false)

    const ui  = useToast()
    const inv = useInventory()
    const game = useGameFlow({
      wallet:  w.wallet,
      account: w.account,
      address: w.address,
      priceMist: inv.priceMist,
      loadAll: inv.loadAll,
      refreshBalance: w.refreshBalance,
      notify: ui.showToast,
    })

    // Load now, and again whenever the wallet switches account
    watch(w.address, (addr) => {
      if (!addr) return
      game.resetStage()
      inv.loadAll(addr)
    }, { immediate: true })

    function switchTab(name) {
      activeTab.value = name
      if (name !== 'boxes') game.resetStage()
      window.scrollTo({ top: 0 })
    }

    const totalPower = computed(() =>
      inv.gameItems.value.reduce((sum, it) => sum + Number(it.power || 0), 0))

    function goHome() {
      switchTab('buy')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    // Keep the balance current without a button: re-read it whenever the user
    // comes back to this tab (e.g. after using the faucet), and every 30 s.
    function onVisible() { if (!document.hidden) w.refreshBalance() }
    let balanceTimer
    onMounted(() => {
      document.addEventListener('visibilitychange', onVisible)
      window.addEventListener('focus', onVisible)
      balanceTimer = setInterval(onVisible, 30_000)
    })
    onBeforeUnmount(() => {
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('focus', onVisible)
      clearInterval(balanceTimer)
    })

    function showEmpty(tab) {
      if (!inv.loaded.value) return false
      if (tab === 'boxes') return inv.lootBoxes.value.length === 0 && game.stage.value === 'idle'
      return inv.gameItems.value.length === 0
    }

    async function refresh() {
      await Promise.all([w.refreshBalance(), inv.loadAll(w.address.value)])
    }

    const neededMist = computed(() => inv.priceMist.value + GAS_BUFFER_MIST)
    const haveMist = computed(() =>
      w.balance.value == null ? null : BigInt(Math.round(parseFloat(w.balance.value) * 1e9)))
    const needsFunds = computed(() => haveMist.value != null && haveMist.value < neededMist.value)

    async function buy() {
      if (needsFunds.value) {
        ui.showToast(`You need about ${mistsToSui(neededMist.value)} SUI (price + gas). You have ${w.balance.value}.`, 'error')
        return
      }
      if (await game.handleBuy()) activeTab.value = 'boxes'
    }

    async function transfer(item, addr) {
      transferring.value = true
      try {
        const txn = await transferItem(w.wallet.value, w.account.value, item.id, addr)
        transferTarget.value = null
        ui.showToast(`Transferred ${pickItem(item.rarity, item.id).name}.`, 'success', EXPLORER_TX(txn.digest))
        await refresh()
      } catch (e) {
        ui.showToast(readable(e), 'error')
      } finally {
        transferring.value = false
      }
    }

    const burnTarget = ref(null)
    const burning    = ref(false)

    async function burn() {
      const item = burnTarget.value
      if (!item || burning.value) return
      const name = pickItem(item.rarity, item.id).name
      burning.value = true
      try {
        const txn = await burnItem(w.wallet.value, w.account.value, item.id)
        burnTarget.value = null
        if (viewingItem.value?.id === item.id) viewingItem.value = null
        ui.showToast(`${name} burned.`, 'success', EXPLORER_TX(txn.digest))
        await refresh()
      } catch (e) {
        ui.showToast(readable(e), 'error')
      } finally {
        burning.value = false
      }
    }

    return {
      RARITIES,
      activeTab, switchTab, goHome, showEmpty,
      viewingItem, transferTarget, transferring, burnTarget, burning,
      ui, inv, game,
      refresh, buy, transfer, burn,
      needsFunds, neededMist, mistsToSui, totalPower,
    }
  },
}
</script>

<style scoped>
.dashboard { min-height: 100vh; display: flex; flex-direction: column; }

.main {
  width: 100%;
  max-width: 1180px;
  margin: 0 auto;
  padding: 0 28px 80px;
}
.page { animation: rise .3s ease-out; }

@media (max-width: 720px) {
  .main { padding: 18px 14px 110px; }
}

.banner {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  padding: 12px 16px; margin-bottom: 24px;
  border: 1px solid rgba(255, 90, 90, .35);
  background: rgba(255, 90, 90, .06);
  border-radius: 10px;
  color: var(--danger); font-size: 0.875rem;
}

.loading {
  display: flex; align-items: center; justify-content: center; gap: 10px;
  padding: 60px 0;
  color: var(--muted); font-size: 0.9rem;
}
</style>
