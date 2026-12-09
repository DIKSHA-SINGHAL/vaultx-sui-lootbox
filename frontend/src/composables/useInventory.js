/**
 * composables/useInventory.js
 * The player's boxes and items, plus the bits of GameConfig the UI shows.
 */

import { ref } from 'vue'
import { fetchLootBoxes, fetchGameItems, fetchGameConfig } from '../services/game.js'
import { DEFAULT_PRICE_MIST } from '../config/sui.js'

export function useInventory() {
  const lootBoxes  = ref([])
  const gameItems  = ref([])
  const totalSold  = ref(null)
  const priceMist  = ref(DEFAULT_PRICE_MIST)
  const paused     = ref(false)
  const loadingInv = ref(false)
  const loaded     = ref(false)   // at least one successful load
  const loadError  = ref(null)

  let inflight = 0

  async function loadAll(address) {
    if (!address) return
    const ticket = ++inflight
    loadingInv.value = true
    loadError.value  = null
    try {
      const [boxes, items, cfg] = await Promise.all([
        fetchLootBoxes(address),
        fetchGameItems(address),
        fetchGameConfig().catch(() => null),
      ])
      if (ticket !== inflight) return   // a newer load superseded this one
      lootBoxes.value = boxes
      gameItems.value = items
      if (cfg) {
        totalSold.value = cfg.totalSold
        priceMist.value = cfg.price
        paused.value    = cfg.paused
      }
      loaded.value = true
    } catch (err) {
      if (ticket === inflight) loadError.value = err?.message || 'Could not load inventory.'
    } finally {
      if (ticket === inflight) loadingInv.value = false
    }
  }

  return {
    lootBoxes, gameItems, totalSold, priceMist, paused,
    loadingInv, loaded, loadError,
    loadAll,
  }
}
