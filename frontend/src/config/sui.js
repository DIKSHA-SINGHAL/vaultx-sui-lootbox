/**
 * config/sui.js
 * Every Sui constant the frontend needs, plus the shared RPC client.
 *
 * Public fullnodes no longer serve JSON-RPC, so reads go through the
 * gRPC-web client. If the contract is redeployed, update PACKAGE_ID
 * and GAME_CONFIG here.
 */

import { SuiGrpcClient } from '@mysten/sui/grpc'

export const NETWORK = 'testnet'
export const CHAIN   = `sui:${NETWORK}`

export const client = new SuiGrpcClient({
  network: NETWORK,
  baseUrl: `https://fullnode.${NETWORK}.sui.io:443`,
})

// Deployed vaultx package. Must be the publish that matches contract/sources:
// an older publish (0xb83f…) has no loot_box module, so buying fails there.
export const PACKAGE_ID =
  '0xc6dc2e4cdd6c9a9a450f9e5efeeb10f37e4660c4b5acfad14606782e82c547d8'

// Shared GameConfig created by that publish (price, weights, treasury, pity trackers)
export const GAME_CONFIG =
  '0xb8bbe5a2d1190ff0927a0491e833c636c026babd3221aa372fda70d4cc3c8673'

export const TYPES = {
  lootBox:  `${PACKAGE_ID}::loot_box::LootBox`,
  gameItem: `${PACKAGE_ID}::game_item::GameItem`,
  opened:   `${PACKAGE_ID}::events::LootBoxOpened`,
}

// Fallback price if GameConfig can't be read (0.1 SUI in MIST)
export const DEFAULT_PRICE_MIST = 100_000_000n

// Rough gas headroom we ask for on top of the box price
export const GAS_BUFFER_MIST = 15_000_000n

export const EXPLORER_TX = (digest) => `https://suiscan.xyz/${NETWORK}/tx/${digest}`
