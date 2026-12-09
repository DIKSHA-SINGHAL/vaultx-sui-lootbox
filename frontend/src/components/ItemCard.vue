<template>
  <article
    :class="['game-card', rarity.key, size, { clickable }]"
    :tabindex="clickable ? 0 : undefined"
    @click="clickable && $emit('click', item)"
    @keydown.enter="clickable && $emit('click', item)"
  >
    <div class="card-top">
      <div :class="['tier-tag', rarity.key]">{{ rarity.label }}</div>
      <div class="card-power">⚡ {{ item.power }}</div>
    </div>

    <div class="card-icon" aria-hidden="true">{{ picked.emoji }}</div>

    <div class="card-name">{{ picked.name }}</div>
    <div v-if="size === 'large'" class="card-subname">{{ picked.subname }}</div>
    <div class="card-origin">Box #{{ item.originBox }}</div>

    <div v-if="size === 'mini'" class="card-actions">
      <button class="act act-transfer" @click.stop="$emit('clickTransfer', item)">Transfer</button>
      <button class="act act-burn" @click.stop="$emit('clickBurn', item)">Burn</button>
    </div>
  </article>
</template>

<script>
import { computed } from 'vue'
import { getRarity } from '../config/rarity.js'
import { pickItem }  from '../config/items.js'

export default {
  name: 'ItemCard',
  props: {
    item:      { type: Object,  required: true },
    size:      { type: String,  default: 'large' },   // 'large' | 'mini'
    clickable: { type: Boolean, default: false },
  },
  emits: ['click', 'clickTransfer', 'clickBurn'],
  setup(props) {
    const rarity = computed(() => getRarity(props.item.rarity))
    const picked = computed(() => pickItem(props.item.rarity, props.item.id))
    return { rarity, picked }
  },
}
</script>

<style scoped>
.game-card {
  border-radius: 10px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: transform .2s, box-shadow .2s;
}
.game-card.large { padding: 16px 16px 14px; gap: 6px; }
.game-card.mini  { padding: 10px 10px 0; gap: 4px; }
.game-card.clickable { cursor: pointer; }
.game-card.mini:hover { transform: translateY(-4px); }

/* Tier gradient backgrounds */
.game-card.common    { background: linear-gradient(160deg, #1e2228 0%, #0f0f14 100%); border: 1px solid rgba(136,153,170,0.35); }
.game-card.rare      { background: linear-gradient(160deg, #0a1830 0%, #0a0a14 100%); border: 1px solid rgba(68,136,255,0.5); }
.game-card.epic      { background: linear-gradient(160deg, #150a28 0%, #0a0a14 100%); border: 1px solid rgba(170,68,255,0.5); }
.game-card.legendary { background: linear-gradient(160deg, #1e1200 0%, #0a0a0a 100%); border: 1px solid rgba(255,170,0,0.6); animation: lgPulse 2.5s ease-in-out infinite; }

.game-card.rare:hover  { box-shadow: 0 0 18px rgba(68,136,255,0.18); }
.game-card.epic:hover  { box-shadow: 0 0 18px rgba(170,68,255,0.2); }

@keyframes lgPulse {
  0%, 100% { box-shadow: 0 0 0 rgba(255,170,0,0); }
  50%      { box-shadow: 0 0 22px rgba(255,170,0,0.25); }
}

.card-top { display: flex; justify-content: space-between; align-items: center; }

.tier-tag {
  font-size: 10px; font-weight: 700;
  letter-spacing: 1.5px; text-transform: uppercase;
  padding: 3px 8px; border-radius: 3px;
}
.tier-tag.common    { color: #8899aa; background: rgba(136,153,170,0.12); }
.tier-tag.rare      { color: #4488ff; background: rgba(68,136,255,0.12); }
.tier-tag.epic      { color: #aa44ff; background: rgba(170,68,255,0.12); }
.tier-tag.legendary { color: #ffaa00; background: rgba(255,170,0,0.12); }

.card-power { font-size: 12px; color: var(--muted); font-weight: 600; }

.card-icon {
  font-size: 40px; line-height: 1;
  height: 56px;
  display: flex; align-items: center; justify-content: center;
  margin: 4px 0;
}
.large .card-icon { font-size: 64px; height: 96px; }

.card-name {
  font-family: var(--display);
  font-size: 15px; font-weight: 700;
  letter-spacing: 0.03em;
  color: var(--text); text-align: center;
}
.large .card-name { font-size: 20px; }
.card-subname { font-size: 12px; color: var(--muted); font-style: italic; text-align: center; opacity: 0.8; }
.card-origin  { font-size: 10px; color: var(--faint); text-align: center; letter-spacing: 0.05em; }

.card-actions { display: flex; gap: 6px; padding: 8px 0 10px; margin-top: auto; }

.act {
  flex: 1; padding: 5px 4px;
  font-size: 11px; font-weight: 500;
  border-radius: 3px;
  letter-spacing: 0.3px;
  transition: all .15s;
}
.act-transfer { border: 1px solid rgba(255,255,255,0.12); color: rgba(200,200,220,0.7); }
.act-transfer:hover { border-color: #4488ff; color: #4488ff; }
.act-burn     { border: 1px solid rgba(255,60,60,0.2); color: rgba(255,100,100,0.6); }
.act-burn:hover { border-color: rgba(255,60,60,0.6); color: #ff6464; }
</style>
