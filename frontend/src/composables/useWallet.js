/**
 * composables/useWallet.js
 * Wallet connection state: connect / disconnect / reconnect on reload,
 * the active account, and its SUI balance.
 *
 * Wallet and account objects come from the browser extension and must
 * not be wrapped in Vue proxies, hence shallowRef + markRaw.
 */

import { ref, shallowRef, computed, markRaw } from 'vue'
import {
  connectWallet, disconnectWallet, onAccountsChange, pickAccount, fetchBalance,
  findWallet, classifyConnectError,
} from '../services/wallet.js'
import { shortAddr } from '../utils/format.js'

const REMEMBER_KEY = 'vaultx:autoconnect'

function remember(on) {
  try { on ? localStorage.setItem(REMEMBER_KEY, '1') : localStorage.removeItem(REMEMBER_KEY) } catch {}
}
function remembered() {
  try { return localStorage.getItem(REMEMBER_KEY) === '1' } catch { return false }
}

export function useWallet() {
  const connected    = ref(false)
  const connecting   = ref(false)
  const restoring    = ref(remembered())   // true while we try a silent reconnect
  const connectError = ref(null)
  // 'checking' | 'missing' | 'found' | 'needs-setup' — drives the setup guide
  const walletStatus = ref('checking')
  const detectedName = ref('')

  const wallet  = shallowRef(null)
  const account = shallowRef(null)
  const address = ref(null)
  const balance = ref(null)                // string like "1.2345", null until loaded

  const shortAddrDisplay = computed(() => shortAddr(address.value))
  const walletName       = computed(() => wallet.value?.name ?? '')

  let stopListening = () => {}

  function adopt(w, acct) {
    stopListening()
    wallet.value  = markRaw(w)
    account.value = markRaw(acct)
    address.value = acct.address
    connected.value = true
    remember(true)

    stopListening = onAccountsChange(w, (accounts) => {
      if (!accounts.length) return reset()
      const next = pickAccount(w)
      if (next && next.address !== address.value) {
        account.value = markRaw(next)
        address.value = next.address
        refreshBalance()
      }
    })

    refreshBalance()
  }

  function reset() {
    stopListening()
    stopListening = () => {}
    wallet.value = account.value = null
    address.value = balance.value = null
    connected.value = false
  }

  async function connect() {
    connecting.value   = true
    connectError.value = null
    try {
      const { wallet: w, account: a } = await connectWallet()
      adopt(w, a)
    } catch (err) {
      const kind = classifyConnectError(err)
      if (kind === 'missing') {
        walletStatus.value = 'missing'
        connectError.value = null          // the guide explains this better
      } else if (kind === 'needs-setup') {
        walletStatus.value = 'needs-setup'
        connectError.value = null
        detect()   // pick up the wallet's name for the guide
      } else if (kind === 'rejected') {
        connectError.value = 'Connection was cancelled in the wallet.'
      } else {
        connectError.value = err?.message || 'Could not connect to the wallet.'
      }
    } finally {
      connecting.value = false
    }
  }

  async function disconnect() {
    const w = wallet.value
    remember(false)
    reset()
    await disconnectWallet(w)
  }

  async function refreshBalance() {
    if (!address.value) return
    try {
      balance.value = await fetchBalance(address.value)
    } catch {
      // keep the previous value; the header shows a dash if we never got one
    }
  }

  /** Look for an extension without connecting (used by the setup guide). */
  async function detect() {
    const w = await findWallet(1500)
    detectedName.value = w?.name ?? ''
    if (walletStatus.value !== 'needs-setup') walletStatus.value = w ? 'found' : 'missing'
  }
  detect()

  // Reconnect quietly if the user connected on a previous visit
  if (restoring.value) {
    connectWallet({ silent: true })
      .then(res => { if (res) adopt(res.wallet, res.account) })
      .catch(() => remember(false))
      .finally(() => { restoring.value = false })
  }

  return {
    connected, connecting, restoring, connectError,
    walletStatus, detectedName, detect,
    wallet, account, address, balance,
    shortAddrDisplay, walletName,
    connect, disconnect, refreshBalance,
  }
}
