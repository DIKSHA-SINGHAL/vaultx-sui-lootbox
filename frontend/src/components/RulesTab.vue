<template>
  <div class="rules">
    <div class="story">
      <h2>The legend of the Vault</h2>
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

    <div class="panel block">
      <h3>How to play</h3>
      <ol class="steps">
        <li><b>1</b><span>Connect a Sui wallet set to testnet. No signup required.</span></li>
        <li><b>2</b><span>Buy a loot box for 0.1 SUI. A sealed box lands in your wallet.</span></li>
        <li><b>3</b><span>Open it whenever you like. Sui's randomness beacon rolls 0–99 on-chain.</span></li>
        <li><b>4</b><span>A GameItem NFT is minted to you with a rarity tier and power level.</span></li>
        <li><b>5</b><span>Keep it, transfer it to a friend, or burn it. Every action is permanent on-chain.</span></li>
      </ol>
    </div>

    <div class="panel block">
      <h3>Rarity tiers</h3>
      <div class="tier head">
        <span></span><span>Tier</span><span>Roll</span><span>Chance</span><span>Power</span>
      </div>
      <div v-for="r in rarities" :key="r.id" class="tier">
        <span class="ic">{{ icons[r.id] }}</span>
        <span class="nm" :style="{ color: r.color }">{{ r.label }}</span>
        <span class="r">{{ r.rollRange.replace(/\s/g, '') }}</span>
        <span class="r">{{ r.pct }}%</span>
        <span class="r">⚡ {{ r.powerMin }}–{{ r.powerMax }}</span>
      </div>
    </div>

    <div class="panel block wide">
      <h3>Fairness guarantee</h3>
      <ul class="fair">
        <li><b><VxIcon name="dice" :size="20" /></b><span>Every roll comes from Sui's randomness object at <code>0x8</code>, and the contract checks it's really that object.</span></li>
        <li><b><VxIcon name="shield" :size="20" /></b><span><code>open_box</code> is an entry function, so no other contract can call it and cancel a roll it doesn't like.</span></li>
        <li><b><VxIcon name="search" :size="20" /></b><span>The raw roll is published in the <code>LootBoxOpened</code> event, so you can check your tier yourself.</span></li>
        <li><b class="gold"><VxIcon name="crown" :size="20" /></b><span>Pity system: 30 opens in a row without a Legendary guarantees a Legendary on the next one.</span></li>
      </ul>
    </div>
  </div>
</template>

<script>
import { RARITIES } from '../config/rarity.js'
import VxIcon from './VxIcon.vue'

export default {
  name: 'RulesTab',
  components: { VxIcon },
  setup() {
    return { rarities: RARITIES, icons: ['🗡️', '💎', '🔮', '⚡'] }
  },
}
</script>

<style scoped>
.rules { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; }
.wide, .story { grid-column: 1 / -1; }

.story {
  padding: 26px 28px;
  border-left: 3px solid var(--purple);
  border-radius: 0 14px 14px 0;
  background: linear-gradient(90deg, rgba(var(--purple-rgb), 0.16), rgba(var(--accent-rgb), 0.03) 50%, transparent 80%);
}
.story h2 {
  font-family: var(--display); font-size: 1.8rem; letter-spacing: 0.06em;
  color: var(--accent);
  text-shadow: 0 0 9px rgba(var(--accent-rgb), 0.25);
  margin-bottom: 10px;
}
.story p { max-width: 780px; color: var(--body); line-height: 1.75; margin-bottom: 8px; }
.story p:last-child { margin-bottom: 0; }

.block { padding: 22px; }
h3 {
  font-family: var(--display); font-weight: 700;
  font-size: 0.85rem; letter-spacing: 0.22em; text-transform: uppercase;
  color: var(--purple-hi);
  margin-bottom: 16px;
}

.steps, .fair { list-style: none; display: flex; flex-direction: column; gap: 14px; }
.steps li, .fair li { display: flex; gap: 14px; align-items: flex-start; color: var(--body); line-height: 1.55; }
.steps b, .fair b {
  flex-shrink: 0;
  width: 30px; height: 30px; border-radius: 6px;
  display: grid; place-items: center;
  font-family: var(--display);
  color: var(--accent);
  border: 1px solid rgba(var(--accent-rgb), 0.4);
  background: var(--accent-soft);
}
.fair b { width: 38px; height: 38px; border-radius: 10px; box-shadow: 0 0 10px rgba(var(--accent-rgb), 0.08); }
.fair li { align-items: center; }
.fair b.gold { color: var(--legendary); border-color: rgba(255, 176, 32, 0.4); background: rgba(255, 176, 32, 0.08); }

/* fixed columns so every row lines up */
.tier {
  display: grid;
  grid-template-columns: 28px 1fr 62px 58px 74px;
  gap: 10px;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid var(--line);
}
.tier:last-child { border-bottom: 0; }
.tier.head { padding-top: 0; font-size: 0.62rem; letter-spacing: 0.18em; text-transform: uppercase; color: var(--faint); }
.tier.head span:nth-child(n+3) { text-align: right; }
.ic { text-align: center; }
.nm { font-family: var(--display); font-weight: 700; font-size: 1.05rem; }
.r { text-align: right; white-space: nowrap; font-family: var(--mono); font-size: 0.85rem; color: var(--muted); }

code { font-family: var(--mono); font-size: 0.82rem; color: var(--accent); }

@media (max-width: 720px) {
  .rules { grid-template-columns: 1fr; gap: 16px; }
  .story { padding: 20px; }
  .story h2 { font-size: 1.5rem; }
  .block { padding: 18px; }
  .tier { grid-template-columns: 22px 1fr 50px 40px 62px; gap: 6px; }
  .r { font-size: 0.75rem; }
}

.steps b { color: var(--purple-hi); border-color: var(--purple-line); background: var(--purple-soft); }
</style>
