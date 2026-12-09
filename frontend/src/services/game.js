/**
 * services/game.js
 * Chain reads and writes for VaultX.
 *
 *   buy box   → vaultx::loot_box::buy
 *   open box  → vaultx::open_box::open_box   (entry)
 *   transfer  → vaultx::game_item::transfer_item
 *   burn      → vaultx::game_item::burn_item
 *
 * Object contents are decoded from BCS using layouts that mirror the
 * Move structs, so the result doesn't depend on which RPC flavour
 * (gRPC / GraphQL) happens to render JSON a certain way.
 */

import { Transaction } from '@mysten/sui/transactions'
import { bcs }         from '@mysten/sui/bcs'
import { client, CHAIN, PACKAGE_ID, GAME_CONFIG, TYPES, DEFAULT_PRICE_MIST } from '../config/sui.js'

// ── BCS layouts (field order must match the Move source) ──────
const LootBoxBcs = bcs.struct('LootBox', {
  id:           bcs.Address,
  owner:        bcs.Address,
  purchased_at: bcs.u64(),
  box_number:   bcs.u64(),
})

const GameItemBcs = bcs.struct('GameItem', {
  id:         bcs.Address,
  name:       bcs.string(),
  rarity:     bcs.u8(),
  power:      bcs.u8(),
  minted_at:  bcs.u64(),
  origin_box: bcs.u64(),
  owner:      bcs.Address,
})

const GameConfigBcs = bcs.struct('GameConfig', {
  id:               bcs.Address,
  token_price:      bcs.u64(),
  common_weight:    bcs.u8(),
  rare_weight:      bcs.u8(),
  epic_weight:      bcs.u8(),
  legendary_weight: bcs.u8(),
  total_boxes_sold: bcs.u64(),
  treasury:         bcs.u64(),   // Balance<SUI> is a single u64
  is_paused:        bcs.bool(),
})

const LootBoxOpenedBcs = bcs.struct('LootBoxOpened', {
  box_id:         bcs.Address,
  item_id:        bcs.Address,
  rarity:         bcs.u8(),
  power:          bcs.u8(),
  owner:          bcs.Address,
  raw_roll:       bcs.u8(),
  pity_triggered: bcs.bool(),
  timestamp_ms:   bcs.u64(),
})

// Abort codes from vaultx::errors
const ABORT_MESSAGES = {
  1001: 'The game is paused right now.',
  1002: 'Payment did not match the box price. Refresh and try again.',
  1005: 'That recipient address is not allowed.',
  1006: 'Invalid randomness source.',
}

function toItem(obj) {
  const f = GameItemBcs.parse(obj.content)
  return {
    id:        obj.objectId,
    name:      f.name,
    rarity:    f.rarity,
    power:     f.power,
    originBox: f.origin_box,
    mintedAt:  f.minted_at,
  }
}

function toBox(obj) {
  const f = LootBoxBcs.parse(obj.content)
  return {
    id:          obj.objectId,
    boxNumber:   f.box_number,
    purchasedAt: f.purchased_at,
  }
}

// Walk every page of owned objects of one type
async function listAllOwned(owner, type) {
  const out = []
  let cursor = null
  do {
    const page = await client.listOwnedObjects({ owner, type, cursor, limit: 50, include: { content: true } })
    out.push(...page.objects)
    cursor = page.hasNextPage ? page.cursor : null
  } while (cursor)
  return out
}

function describeFailure(status) {
  const err = status?.error
  const code = Number(err?.MoveAbort?.abortCode)
  if (code && ABORT_MESSAGES[code]) return ABORT_MESSAGES[code]
  return err?.message || 'Transaction failed on-chain.'
}

/**
 * Ask the wallet to sign + submit, then wait until the fullnode has
 * indexed it so follow-up reads see the new objects.
 * Returns the confirmed transaction (with events).
 */
async function signAndExecute(wallet, account, tx) {
  tx.setSenderIfNotSet(account.address)

  const modern = wallet.features['sui:signAndExecuteTransaction']
  const legacy = wallet.features['sui:signAndExecuteTransactionBlock']

  let digest
  if (modern) {
    ;({ digest } = await modern.signAndExecuteTransaction({ transaction: tx, account, chain: CHAIN }))
  } else if (legacy) {
    ;({ digest } = await legacy.signAndExecuteTransactionBlock({ transactionBlock: tx, account, chain: CHAIN }))
  } else {
    throw new Error('This wallet cannot sign Sui transactions.')
  }

  const result = await client.waitForTransaction({
    digest,
    timeout: 60_000,
    include: { effects: true, events: true },
  })

  const txn = result.Transaction ?? result.FailedTransaction
  if (!txn.status.success) throw new Error(describeFailure(txn.status))
  return txn
}

// ── Writes ────────────────────────────────────────────────────

export async function buyBox(wallet, account, priceMist = DEFAULT_PRICE_MIST) {
  const tx = new Transaction()
  const [payment] = tx.splitCoins(tx.gas, [BigInt(priceMist)])
  tx.moveCall({
    target: `${PACKAGE_ID}::loot_box::buy`,
    arguments: [tx.object(GAME_CONFIG), payment, tx.object.clock()],
  })
  return signAndExecute(wallet, account, tx)
}

/** Opens a box and returns the freshly minted item plus the raw roll. */
export async function openBox(wallet, account, lootBoxId) {
  const tx = new Transaction()
  tx.moveCall({
    target: `${PACKAGE_ID}::open_box::open_box`,
    arguments: [
      tx.object(GAME_CONFIG),
      tx.object(lootBoxId),
      tx.object.random(),
      tx.object.clock(),
    ],
  })
  const txn = await signAndExecute(wallet, account, tx)

  const ev = txn.events?.find(e => e.eventType === TYPES.opened)
  if (!ev) return { item: null, roll: null, pity: false, digest: txn.digest }

  const data = LootBoxOpenedBcs.parse(ev.bcs)
  const { object } = await client.getObject({ objectId: data.item_id, include: { content: true } })
  return {
    item:   toItem(object),
    roll:   data.raw_roll,
    pity:   data.pity_triggered,
    digest: txn.digest,
  }
}

export async function transferItem(wallet, account, itemId, recipient) {
  const tx = new Transaction()
  tx.moveCall({
    target: `${PACKAGE_ID}::game_item::transfer_item`,
    arguments: [tx.object(itemId), tx.pure.address(recipient), tx.object.clock()],
  })
  return signAndExecute(wallet, account, tx)
}

export async function burnItem(wallet, account, itemId) {
  const tx = new Transaction()
  tx.moveCall({
    target: `${PACKAGE_ID}::game_item::burn_item`,
    arguments: [tx.object(itemId), tx.object.clock()],
  })
  return signAndExecute(wallet, account, tx)
}

// ── Reads ─────────────────────────────────────────────────────

export async function fetchLootBoxes(address) {
  const objs = await listAllOwned(address, TYPES.lootBox)
  return objs.map(toBox).sort((a, b) => Number(a.boxNumber) - Number(b.boxNumber))
}

export async function fetchGameItems(address) {
  const objs = await listAllOwned(address, TYPES.gameItem)
  // Newest first
  return objs.map(toItem).sort((a, b) => Number(b.mintedAt) - Number(a.mintedAt))
}

export async function fetchGameConfig() {
  const { object } = await client.getObject({ objectId: GAME_CONFIG, include: { content: true } })
  const f = GameConfigBcs.parse(object.content)
  return {
    price:     BigInt(f.token_price),
    totalSold: f.total_boxes_sold,
    paused:    f.is_paused,
    weights:   [f.common_weight, f.rare_weight, f.epic_weight, f.legendary_weight],
  }
}
