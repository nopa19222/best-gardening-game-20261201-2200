// Sunnybrook Garden — hud: the panels around the garden canvas.
// Seed inventory, harvest inventory, the season calendar and the tool belt
// are DOM, so they stay crisp in screenshots at any size.

import { CROPS, CROP_IDS, TOOLS, TOOL_IDS, SEASONS, DAYS_PER_SEASON, WEATHER, FERTILIZER_PRICE, COIN_GOAL, HARVEST_GOAL, rankFor } from './config.js';
import { seasonOf, seasonDayLabel, yearProgress } from './state.js';

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

export function buildHud(state, hooks) {
  // hooks: { onTool(id), onSeed(id), onBuySeed(id), onBuyFertilizer(), onSell(), onEndDay(), onNewGame(), onMute() }
  const toolsBox = document.getElementById('tools');
  for (const id of TOOL_IDS) {
    const t = TOOLS[id];
    const b = el('button', 'tool', `${t.icon} ${t.name}`);
    b.dataset.tool = id;
    b.title = `${t.desc} (key ${t.key})`;
    b.addEventListener('click', () => hooks.onTool(id));
    toolsBox.appendChild(b);
  }

  const shopBox = document.getElementById('shop');
  for (const id of CROP_IDS) {
    const c = CROPS[id];
    const row = el('div', 'shop-row');
    row.dataset.crop = id;
    const label = el('span', 'shop-label', `${c.icon} ${c.name}`);
    label.title = `${c.desc} Grows in ${c.growDays} watered days, sells for ${c.sellPrice} coins.`;
    const count = el('span', 'shop-count', '×0');
    const buy = el('button', 'buy', `Buy ${c.seedPrice}🪙`);
    buy.addEventListener('click', () => hooks.onBuySeed(id));
    row.append(label, count, buy);
    shopBox.appendChild(row);
  }
  const fertRow = el('div', 'shop-row');
  fertRow.append(el('span', 'shop-label', '✨ Fertilizer'));
  const fertCount = el('span', 'shop-count', '×0');
  fertCount.id = 'fertilizer-count';
  const fertBuy = el('button', 'buy', `Buy ${FERTILIZER_PRICE}🪙`);
  fertBuy.addEventListener('click', hooks.onBuyFertilizer);
  fertRow.append(fertCount, fertBuy);
  shopBox.appendChild(fertRow);

  document.getElementById('sell-btn').addEventListener('click', hooks.onSell);
  document.getElementById('end-day-btn').addEventListener('click', hooks.onEndDay);
  document.getElementById('new-game-btn').addEventListener('click', hooks.onNewGame);
  document.getElementById('mute-btn').addEventListener('click', hooks.onMute);

  // Seed picker row under the tools: click a crop to plant it.
  const picker = document.getElementById('seed-picker');
  for (const id of CROP_IDS) {
    const c = CROPS[id];
    const b = el('button', 'seed-pick', `${c.icon} ${c.name}`);
    b.dataset.seed = id;
    b.title = c.desc;
    b.addEventListener('click', () => hooks.onSeed(id));
    picker.appendChild(b);
  }
}

export function updateHud(state) {
  // Calendar + coins + weather.
  document.getElementById('season-label').textContent = seasonDayLabel(state);
  document.getElementById('year-label').textContent = `Year ${state.year}`;
  document.getElementById('weather-label').textContent = `${WEATHER[state.weather].icon} ${WEATHER[state.weather].name}`;
  document.getElementById('coins-label').textContent = `🪙 ${state.coins}`;
  document.getElementById('harvest-label').textContent = `🧺 ${state.totalHarvests} harvested`;
  document.getElementById('rank-label').textContent = `🌿 ${rankFor(state.totalHarvests).title}`;

  // Season progress strip: four season chips, current one lit.
  const strip = document.getElementById('season-strip');
  strip.innerHTML = '';
  SEASONS.forEach((s, i) => {
    const chip = el('span', 'season-chip' + (i === state.seasonIndex ? ' current' : ''), `${s.icon} ${s.name}`);
    strip.appendChild(chip);
  });
  document.getElementById('year-bar').style.width = `${Math.round(yearProgress(state) * 100)}%`;

  // Goal line.
  document.getElementById('goal-label').textContent =
    `Goal: ${COIN_GOAL} coins + ${HARVEST_GOAL} harvests by end of Autumn — ${state.coins}/${COIN_GOAL} 🪙 · ${state.totalHarvests}/${HARVEST_GOAL} 🧺`;

  // Tools: highlight the one in hand.
  for (const b of document.querySelectorAll('#tools .tool')) {
    b.classList.toggle('active', b.dataset.tool === state.selectedTool);
  }
  for (const b of document.querySelectorAll('#seed-picker .seed-pick')) {
    const n = state.seeds[b.dataset.seed] || 0;
    b.classList.toggle('active', b.dataset.seed === state.selectedSeed && state.selectedTool === 'seeds');
    b.classList.toggle('empty', n <= 0);
    b.textContent = `${CROPS[b.dataset.seed].icon} ${CROPS[b.dataset.seed].name} ×${n}`;
  }

  // Shop counts.
  for (const row of document.querySelectorAll('#shop .shop-row[data-crop]')) {
    const id = row.dataset.crop;
    row.querySelector('.shop-count').textContent = `×${state.seeds[id] || 0}`;
  }
  document.getElementById('fertilizer-count').textContent = `×${state.fertilizer}`;

  // Harvest basket.
  const basket = document.getElementById('basket');
  basket.innerHTML = '';
  let totalValue = 0;
  let empty = true;
  for (const id of CROP_IDS) {
    const n = state.harvest[id] || 0;
    if (n > 0) {
      empty = false;
      totalValue += n * CROPS[id].sellPrice;
      basket.appendChild(el('div', 'basket-row', `${CROPS[id].icon} ${CROPS[id].name} ×${n} — ${n * CROPS[id].sellPrice}🪙`));
    }
  }
  if (empty) basket.appendChild(el('div', 'basket-empty', 'Basket is empty — harvest a ripe crop!'));
  document.getElementById('sell-btn').textContent = totalValue > 0 ? `Sell harvest (${totalValue}🪙)` : 'Sell harvest';

  // Tool hint + log.
  const tool = TOOLS[state.selectedTool];
  document.getElementById('tool-hint').textContent =
    state.selectedTool === 'seeds'
      ? `${tool.icon} Planting: ${CROPS[state.selectedSeed].icon} ${CROPS[state.selectedSeed].name} — click a tilled bed.`
      : `${tool.icon} ${tool.name} in hand — ${tool.desc}`;
  const logBox = document.getElementById('log');
  logBox.innerHTML = '';
  for (const line of state.log.slice(-4)) logBox.appendChild(el('div', 'log-line', line));

  // End-of-game banner.
  const banner = document.getElementById('end-banner');
  if (state.over) {
    banner.style.display = 'block';
    banner.textContent = state.won
      ? `🏆 Master Gardener! ${state.coins} coins and ${state.totalHarvests} harvests — goal reached!`
      : '🌙 The year is over. Start a new year and keep growing!';
  } else {
    banner.style.display = 'none';
  }

  document.getElementById('mute-btn').textContent = state.muted ? '🔇 Muted' : '🔊 Sound on';
  document.getElementById('end-day-btn').disabled = state.over;
}
