<template>
  <div class="dashboard">
    <AppHeader
      :short-addr="wallet.shortAddrDisplay.value"
      :address="wallet.address.value"
      :balance="wallet.balance.value"
      :wallet-name="wallet.walletName.value"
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

      <div v-show="activeTab === 'buy'">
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
          :total-sold="inv.totalSold.value"
          :rarities="RARITIES"
          @buy="buy"
        />
      </div>

      <div v-show="activeTab === 'boxes'">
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
          action="Go to shop"
          @action="switchTab('buy')"
        />
      </div>

      <div v-show="activeTab === 'nfts'">
        <CollectionSection
          :game-items="inv.gameItems.value"
          @transfer="transferTarget = $event"
          @burn="burn"
          @view-item="viewingItem = $event"
        />
        <EmptyState
          v-if="showEmpty('nfts')"
          title="Nothing here yet"
          :text="inv.lootBoxes.value.length ? 'You have boxes waiting to be opened.' : 'Buy a box and open it to get your first item.'"
          :action="inv.lootBoxes.value.length ? 'Open a box' : 'Go to shop'"
          @action="switchTab(inv.lootBoxes.value.length ? 'boxes' : 'buy')"
        />
      </div>

      <div v-show="activeTab === 'rulebook'">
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

export default {
  name: 'Dashboard',
  components: {
    AppHeader, NavTabs, BuySection, BoxesSection, CollectionSection,
    RulesTab, ItemModal, TransferModal, ToastNotification, EmptyState, FundingNotice,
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
    }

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

    async function burn(item) {
      const name = pickItem(item.rarity, item.id).name
      if (!window.confirm(`Burn ${name} (#${item.originBox})? It will be destroyed for good.`)) return
      try {
        const txn = await burnItem(w.wallet.value, w.account.value, item.id)
        ui.showToast(`${name} burned.`, 'success', EXPLORER_TX(txn.digest))
        await refresh()
      } catch (e) {
        ui.showToast(readable(e), 'error')
      }
    }

    return {
      RARITIES,
      activeTab, switchTab, goHome, showEmpty,
      viewingItem, transferTarget, transferring,
      ui, inv, game,
      refresh, buy, transfer, burn,
      needsFunds, neededMist, mistsToSui,
    }
  },
}
</script>

<style scoped>
.dashboard { min-height: 100vh; display: flex; flex-direction: column; }

.main {
  width: 100%;
  max-width: 760px;
  margin: 0 auto;
  padding: 8px 20px 80px;
}

.banner {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  padding: 10px 14px; margin-bottom: 24px;
  border: 1px solid rgba(224, 102, 90, .35);
  border-radius: var(--radius);
  color: var(--danger); font-size: 0.875rem;
}

.loading {
  display: flex; align-items: center; justify-content: center; gap: 10px;
  padding: 40px 0;
  color: var(--faint); font-size: 0.875rem;
}
</style>
