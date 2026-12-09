/**
 * composables/useGameFlow.js
 * Buying and opening boxes.
 *
 * Opening walks through: idle → opening → rolling → reveal → idle
 *   opening: waiting on the wallet + chain
 *   rolling: short count-up that lands on the real on-chain roll
 *   reveal:  the minted item
 */

import { ref } from 'vue'
import { buyBox, openBox } from '../services/game.js'
import { getRarityLabel }  from '../config/rarity.js'

export function useGameFlow({ wallet, account, address, priceMist, loadAll, refreshBalance, notify }) {
  const buying       = ref(false)
  const opening      = ref(false)
  const stage        = ref('idle')
  const displayRoll  = ref(0)
  const finalRoll    = ref(null)
  const revealedItem = ref(null)
  const pityHit      = ref(false)

  async function refreshAfterTx() {
    await Promise.all([loadAll(address.value), refreshBalance()])
  }

  /** Returns true if the purchase went through. */
  async function handleBuy() {
    if (buying.value) return false
    buying.value = true
    try {
      await buyBox(wallet.value, account.value, priceMist.value)
      notify('Box bought. It is in your Unopened tab.', 'success')
      await refreshAfterTx()
      return true
    } catch (err) {
      notify(readable(err), 'error')
      return false
    } finally {
      buying.value = false
    }
  }

  async function handleOpen(box) {
    if (opening.value) return
    opening.value = true
    stage.value   = 'opening'
    revealedItem.value = null
    finalRoll.value    = null

    try {
      const res = await openBox(wallet.value, account.value, box.id)
      finalRoll.value = res.roll
      pityHit.value   = res.pity

      stage.value = 'rolling'
      await animateRoll(res.roll)

      // Kick off the refresh but don't hold the reveal for it
      refreshAfterTx()

      if (res.item) {
        revealedItem.value = res.item
        stage.value = 'reveal'
        notify(`${getRarityLabel(res.item.rarity)}: ${res.item.name}`, 'success')
      } else {
        stage.value = 'idle'
        notify('Box opened. Your item will show up in My Items.', 'success')
      }
    } catch (err) {
      stage.value = 'idle'
      notify(readable(err), 'error')
    } finally {
      opening.value = false
    }
  }

  // Ticks through random numbers, slowing down, then settles on target.
  function animateRoll(target) {
    return new Promise(resolve => {
      let tick = 0
      const total = 18
      const step = () => {
        tick++
        if (tick >= total) {
          displayRoll.value = target ?? displayRoll.value
          return setTimeout(resolve, 350)
        }
        displayRoll.value = Math.floor(Math.random() * 100)
        setTimeout(step, 40 + tick * 6)
      }
      step()
    })
  }

  function resetStage() {
    if (opening.value) return
    stage.value = 'idle'
    revealedItem.value = null
    finalRoll.value = null
    pityHit.value = false
  }

  return {
    buying, opening, stage, displayRoll, finalRoll, revealedItem, pityHit,
    handleBuy, handleOpen, resetStage,
  }
}

// Wallet errors are often long or technical; trim to something a person can read.
export function readable(err) {
  const msg = String(err?.message || err || 'Something went wrong.')
  if (/reject|denied|cancel/i.test(msg)) return 'Request cancelled in wallet.'
  if (/insufficient|balance/i.test(msg) && /gas|coin|sui/i.test(msg)) return 'Not enough SUI to cover the price and gas.'
  return msg.length > 160 ? msg.slice(0, 157) + '…' : msg
}
