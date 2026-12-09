<template>
  <div class="rules-wrap">
    <div class="story-card">
      <h3>⚔ The Legend of VaultX</h3>
      <p>
        In the decentralised realm of Sui, ancient vaults hold mysterious artefacts of immense
        power. Long sealed by forgotten validators, these vaults are now open to any warrior
        brave enough to unlock them.
      </p>
      <p>
        No king, no admin, no single soul controls what lies within. The Sui Network's own
        randomness beacon, fed by its validators, decides your fate. Not us. Not anyone.
      </p>
      <p>Your wallet is your identity. Your items are yours forever. Welcome to VaultX.</p>
    </div>

    <div class="rule-block">
      <h4>How to Play</h4>
      <div class="rule-item"><div class="rule-num">1</div><span>Connect a Sui wallet set to testnet. No signup required.</span></div>
      <div class="rule-item"><div class="rule-num">2</div><span>Buy a Loot Box for 0.1 SUI. A sealed box lands in your wallet.</span></div>
      <div class="rule-item"><div class="rule-num">3</div><span>Open it whenever you like. Sui's randomness beacon rolls 0–99 on-chain.</span></div>
      <div class="rule-item"><div class="rule-num">4</div><span>A GameItem NFT is minted to you with a rarity tier and power level.</span></div>
      <div class="rule-item"><div class="rule-num">5</div><span>Transfer items to friends, or burn them. Every action is permanent on-chain.</span></div>
    </div>

    <div class="rule-block">
      <h4>Rarity Tiers</h4>
      <div class="table-wrap">
        <table class="rarity-table">
          <thead>
            <tr><th>Tier</th><th>Roll Range</th><th>Chance</th><th>Power</th></tr>
          </thead>
          <tbody>
            <tr v-for="r in rarities" :key="r.id">
              <td :style="{ color: r.color, fontWeight: 600 }">{{ r.label }}</td>
              <td class="dim">{{ r.rollRange }}</td>
              <td class="dim">{{ r.pct }}%</td>
              <td class="dim">{{ r.powerMin }} – {{ r.powerMax }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="rule-block">
      <h4>Fairness Guarantee</h4>
      <div class="rule-item">
        <div class="rule-num">✓</div>
        <span>Every roll comes from Sui's randomness object at <code>0x8</code>, and the contract checks it's really that object.</span>
      </div>
      <div class="rule-item">
        <div class="rule-num">✓</div>
        <span><code>open_box</code> is an entry function, so no other contract can call it and cancel a roll it doesn't like.</span>
      </div>
      <div class="rule-item">
        <div class="rule-num">✓</div>
        <span>The raw roll is published in the <code>LootBoxOpened</code> event, so you can check your tier yourself.</span>
      </div>
      <div class="rule-item" style="margin-bottom: 0">
        <div class="rule-num">★</div>
        <span>Pity system: 30 consecutive non-Legendary opens guarantees a Legendary on the next one.</span>
      </div>
    </div>
  </div>
</template>

<script>
import { RARITIES } from '../config/rarity.js'

export default {
  name: 'RulesTab',
  setup() {
    return { rarities: RARITIES }
  },
}
</script>

<style scoped>
.rules-wrap { display: flex; flex-direction: column; gap: 1rem; }

.story-card {
  background: var(--panel);
  border: 1px solid var(--line);
  border-left: 3px solid var(--accent);
  border-radius: 6px;
  padding: 1.5rem;
}
.story-card h3 {
  font-family: var(--display);
  font-size: 1.15rem; font-weight: 700;
  letter-spacing: 0.05em;
  color: var(--accent);
  margin-bottom: 0.75rem;
}
.story-card p { color: var(--muted); font-size: 0.87rem; line-height: 1.7; margin-bottom: 0.6rem; }
.story-card p:last-child { margin-bottom: 0; }

.rule-block {
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 6px;
  padding: 1.25rem 1.5rem;
}
.rule-block h4 {
  font-family: var(--display);
  font-size: 0.9rem; font-weight: 700;
  letter-spacing: 0.1em; text-transform: uppercase;
  margin-bottom: 1rem;
}

.rule-item {
  display: flex; align-items: flex-start; gap: 0.75rem;
  margin-bottom: 0.6rem;
  font-size: 0.85rem; color: var(--muted); line-height: 1.5;
}
.rule-num {
  width: 20px; height: 20px; flex-shrink: 0;
  background: var(--accent-soft);
  border: 1px solid rgba(0, 255, 136, 0.2);
  border-radius: 3px;
  display: grid; place-items: center;
  font-family: var(--display);
  font-size: 0.75rem; font-weight: 700; color: var(--accent);
}

.table-wrap { overflow-x: auto; }
.rarity-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
.rarity-table th {
  text-align: left; padding: 0.5rem 0.75rem;
  border-bottom: 1px solid var(--line);
  color: var(--muted); font-size: 0.72rem;
  font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase;
}
.rarity-table td { padding: 0.6rem 0.75rem; border-bottom: 1px solid rgba(255, 255, 255, 0.03); }
.dim { color: var(--muted); }

code { font-family: var(--mono); color: var(--accent); font-size: 0.8rem; }
</style>
