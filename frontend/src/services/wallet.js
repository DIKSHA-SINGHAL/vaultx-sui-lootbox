/**
 * services/wallet.js
 * Finds a Sui wallet extension via the Wallet Standard, connects to it,
 * and reads balances. Slush is preferred, but any Sui wallet that can
 * sign and execute transactions will work.
 */

import { getWallets, isWalletWithRequiredFeatureSet } from '@mysten/wallet-standard'
import { client, CHAIN } from '../config/sui.js'
import { mistsToSui }    from '../utils/format.js'

const PREFERRED = ['Slush', 'Sui Wallet']

function isUsable(w) {
  return isWalletWithRequiredFeatureSet(w) &&
    (w.features['sui:signAndExecuteTransaction'] || w.features['sui:signAndExecuteTransactionBlock'])
}

function pickWallet(list) {
  const usable = list.filter(isUsable)
  for (const name of PREFERRED) {
    const hit = usable.find(w => w.name === name)
    if (hit) return hit
  }
  return usable[0] ?? null
}

/**
 * Extensions register asynchronously, so on a fresh page load the list
 * can be empty for a moment. Wait briefly for one to show up.
 */
export function findWallet(waitMs = 1500) {
  const api = getWallets()
  const now = pickWallet(api.get())
  if (now || waitMs <= 0) return Promise.resolve(now)

  return new Promise(resolve => {
    const off = api.on('register', () => {
      const w = pickWallet(api.get())
      if (w) { off(); clearTimeout(t); resolve(w) }
    })
    const t = setTimeout(() => { off(); resolve(pickWallet(api.get())) }, waitMs)
  })
}

function pickAccount(wallet) {
  return wallet.accounts.find(a => a.chains.includes(CHAIN)) ?? wallet.accounts[0] ?? null
}

/**
 * Connect to the wallet. With silent=true no popup is shown; it only
 * succeeds if the user already approved this site before.
 */
export async function connectWallet({ silent = false } = {}) {
  const wallet = await findWallet(silent ? 1500 : 800)
  if (!wallet) {
    if (silent) return null
    throw new Error('No Sui wallet found. Install Slush (slush.app) and reload this page.')
  }

  await wallet.features['standard:connect'].connect(silent ? { silent: true } : undefined)

  const account = pickAccount(wallet)
  if (!account) {
    if (silent) return null
    throw new Error('The wallet did not share an account.')
  }
  return { wallet, account }
}

export async function disconnectWallet(wallet) {
  await wallet?.features['standard:disconnect']?.disconnect().catch(() => {})
}

/** Subscribe to account switches inside the extension. Returns an unsubscribe fn. */
export function onAccountsChange(wallet, cb) {
  const events = wallet.features['standard:events']
  if (!events) return () => {}
  return events.on('change', ({ accounts }) => { if (accounts) cb(accounts) })
}

export { pickAccount }

/**
 * Sort a connect error into something the UI can guide the user through.
 *   'missing'     – no Sui wallet extension in this browser
 *   'needs-setup' – extension exists but has no wallet created / is locked
 *   'rejected'    – user closed or declined the popup
 *   'other'
 */
export function classifyConnectError(err) {
  const msg = String(err?.message || err || '')
  if (/no sui wallet found/i.test(msg)) return 'missing'
  if (/set ?up|onboard|no accounts?|create a wallet|locked|unlock/i.test(msg)) return 'needs-setup'
  if (/reject|denied|cancel|closed/i.test(msg)) return 'rejected'
  return 'other'
}

export async function fetchBalance(address) {
  const { balance } = await client.getBalance({ owner: address })
  return mistsToSui(balance.balance)
}
