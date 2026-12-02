// Sunnybrook Garden — simulation: the rules that make planting now different
// from planting later. Water and soil carry between days; seasons reward the
// crops that belong to them; pests and dry spells punish neglect.

import {
  CROPS, SEASONS, DAYS_PER_SEASON, WEATHER, FERTILIZER_PRICE,
  COIN_GOAL, HARVEST_GOAL, GRID_COLS, GRID_ROWS,
} from './config.js';
import { seasonOf } from './state.js';
import { makeRng, pickWeighted, chance } from './random.js';

export function pushLog(state, msg) {
  state.log.push(msg);
  if (state.log.length > 6) state.log.shift();
}

function rngFor(state) {
  // Deterministic per (year, season, day): the same garden replays the same weather.
  return makeRng(state.seed + state.year * 1000 + state.seasonIndex * 100 + state.day);
}

export function rollWeather(state) {
  const rng = rngFor(state);
  const entries = Object.entries(WEATHER).map(([id, w]) => ({ value: id, weight: w.weight }));
  return pickWeighted(rng, entries);
}

export function isMature(plot) {
  return plot.crop && plot.growth >= CROPS[plot.crop].growDays;
}

// --- Tool actions: each returns { ok, message } ---------------------------

export function tillPlot(state, i) {
  const p = state.plots[i];
  if (p.tilled) return { ok: false, message: 'Already tilled. Plant a seed here!' };
  if (p.crop) return { ok: false, message: 'Something already grows here.' };
  p.tilled = true;
  p.moisture = 30;
  return { ok: true, message: 'Bed tilled. Rich dark soil, ready to plant.', sound: 'till' };
}

export function plantSeed(state, i) {
  const p = state.plots[i];
  const cropId = state.selectedSeed;
  const crop = CROPS[cropId];
  if (!p.tilled) return { ok: false, message: 'Till the soil with the Hoe first.' };
  if (p.crop) return { ok: false, message: 'This bed is already planted.' };
  if (p.withered) return { ok: false, message: 'Clear the withered plant with the Shovel first.' };
  if ((state.seeds[cropId] || 0) <= 0) return { ok: false, message: `No ${crop.name} seeds left — buy more in the shop.` };
  state.seeds[cropId] -= 1;
  p.crop = cropId;
  p.growth = 0;
  p.dryDays = 0;
  state.totalPlanted += 1;
  const inSeason = crop.seasons.includes(seasonOf(state).id);
  return {
    ok: true,
    message: inSeason
      ? `${crop.icon} ${crop.name} planted — in season, it will grow fast!`
      : `${crop.icon} ${crop.name} planted — out of season, it grows slowly.`,
    sound: 'plant',
  };
}

export function waterPlot(state, i) {
  const p = state.plots[i];
  if (!p.tilled && !p.crop) return { ok: false, message: 'Nothing to water here. Till a bed first.' };
  if (p.moisture >= 100) return { ok: false, message: 'This bed is already soaked.' };
  p.moisture = 100;
  if (p.dryDays > 0) p.dryDays = 0;
  return { ok: true, message: 'Splish splash — the bed is watered.', sound: 'water' };
}

export function harvestPlot(state, i) {
  const p = state.plots[i];
  if (!p.crop) return { ok: false, message: 'Nothing planted here.' };
  if (p.withered) return { ok: false, message: 'Withered. Clear it with the Shovel.' };
  if (!isMature(p)) {
    const left = CROPS[p.crop].growDays - p.growth;
    return { ok: false, message: `${CROPS[p.crop].name} needs ${left} more watered day${left > 1 ? 's' : ''}.` };
  }
  const crop = CROPS[p.crop];
  const amount = crop.yield;
  state.harvest[p.crop] = (state.harvest[p.crop] || 0) + amount;
  state.totalHarvests += amount;
  if (p.crop === 'sunflower') {
    state.seeds.sunflower = (state.seeds.sunflower || 0) + 1;
  }
  const was = p.crop;
  state.plots[i] = { ...p, crop: null, growth: 0, pest: false, withered: false, fertilized: 0 };
  state.plots[i].tilled = true;
  pushLog(state, `Harvested ${amount}× ${crop.name}!`);
  return { ok: true, message: `Harvested ${amount}× ${crop.name} into your basket.`, sound: 'harvest', harvested: was };
}

export function fertilizePlot(state, i) {
  const p = state.plots[i];
  if (!p.crop) return { ok: false, message: 'Fertilizer only helps a growing crop.' };
  if (p.withered) return { ok: false, message: 'Withered. Clear it with the Shovel.' };
  if (state.fertilizer <= 0) return { ok: false, message: 'No fertilizer left — buy some in the shop.' };
  if (isMature(p)) return { ok: false, message: 'Already mature — harvest it instead!' };
  state.fertilizer -= 1;
  p.growth = Math.min(CROPS[p.crop].growDays, p.growth + 2);
  return { ok: true, message: `Fertilizer! ${CROPS[p.crop].name} jumps ahead.`, sound: 'fertilizer' };
}

export function shovelPlot(state, i) {
  const p = state.plots[i];
  if (p.pest) {
    p.pest = false;
    return { ok: true, message: 'Pest squished! The crop can breathe again.', sound: 'squish' };
  }
  if (p.withered) {
    state.plots[i] = { ...p, crop: null, growth: 0, withered: false, pest: false, tilled: true, moisture: 30 };
    return { ok: true, message: 'Withered plant cleared. The bed is ready again.', sound: 'till' };
  }
  if (p.crop) return { ok: false, message: 'That crop is still growing — the Shovel is for pests and withered plants.' };
  if (p.tilled) {
    p.tilled = false;
    p.moisture = 0;
    return { ok: true, message: 'Bed dug back to grass.', sound: 'till' };
  }
  return { ok: false, message: 'Nothing to clear here.' };
}

// --- Economy ---------------------------------------------------------------

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedPrice) return { ok: false, message: `Need ${crop.seedPrice} coins for ${crop.name} seeds.` };
  state.coins -= crop.seedPrice;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  return { ok: true, message: `Bought 1× ${crop.name} seed.`, sound: 'coin' };
}

export function buyFertilizer(state) {
  if (state.coins < FERTILIZER_PRICE) return { ok: false, message: `Fertilizer costs ${FERTILIZER_PRICE} coins.` };
  state.coins -= FERTILIZER_PRICE;
  state.fertilizer += 1;
  return { ok: true, message: 'Bought 1× fertilizer.', sound: 'coin' };
}

export function sellHarvest(state) {
  let total = 0;
  let count = 0;
  for (const [id, n] of Object.entries(state.harvest)) {
    if (n > 0) { total += n * CROPS[id].sellPrice; count += n; }
  }
  if (count === 0) return { ok: false, message: 'Your basket is empty — harvest something first.' };
  state.harvest = {};
  state.coins += total;
  state.totalEarned += total;
  return { ok: true, message: `Sold ${count} crops for ${total} coins!`, sound: 'coin' };
}

// --- The day ends: growth, thirst, pests, seasons --------------------------

export function endDay(state) {
  if (state.over) return;
  const season = seasonOf(state);
  const rng = rngFor(state);
  let grown = 0;
  let withered = 0;

  for (const p of state.plots) {
    if (!p.crop || p.withered) continue;
    const crop = CROPS[p.crop];
    if (p.moisture > 0) {
      let gain = 1;
      if (crop.seasons.includes(season.id)) gain += 1; // in-season crops sprint
      if (p.pest) gain = 0; // aphids eat the whole day
      p.growth = Math.min(crop.growDays, p.growth + gain);
      if (gain > 0) grown += 1;
      p.moisture = Math.max(0, p.moisture - 60);
      p.dryDays = 0;
    } else {
      p.dryDays += 1;
      if (p.dryDays >= 2) {
        p.withered = true;
        withered += 1;
      }
    }
  }

  // Aphids arrive on warm, dry evenings.
  if (season.id !== 'winter') {
    for (const p of state.plots) {
      if (p.crop && !p.withered && !p.pest && !isMature(p) && chance(rng, 0.06)) {
        p.pest = true;
        pushLog(state, `🐛 Aphids on the ${CROPS[p.crop].name}! Shovel them off.`);
      }
    }
  }

  // Advance the calendar.
  state.day += 1;
  if (state.day > DAYS_PER_SEASON) {
    state.day = 1;
    state.seasonIndex += 1;
    if (state.seasonIndex >= SEASONS.length) {
      state.seasonIndex = 0;
      state.year += 1;
    }
    const next = seasonOf(state);
    pushLog(state, `${next.icon} ${next.name} of Year ${state.year} begins!`);
    if (next.id === 'winter') pushLog(state, '❄️ Winter: only hardy crops thrive. Growth is slow.');
  }

  // Tomorrow's weather.
  state.weather = rollWeather(state);
  if (state.weather === 'rain') {
    for (const p of state.plots) if (p.tilled) p.moisture = 100;
    pushLog(state, '🌧️ Rain tonight waters every bed for free!');
  }

  if (grown > 0) pushLog(state, `${grown} crop${grown > 1 ? 's' : ''} grew today.`);
  if (withered > 0) pushLog(state, `🥀 ${withered} crop${withered > 1 ? 's' : ''} withered from thirst!`);

  // The goal: a thousand coins and a full basket by the end of Autumn.
  if (state.coins >= COIN_GOAL && state.totalHarvests >= HARVEST_GOAL) {
    state.over = true;
    state.won = true;
    pushLog(state, '🏆 Master Gardener! You reached the goal!');
  } else if (state.year > 1 && state.seasonIndex === 0 && state.day === 1) {
    state.over = true;
    pushLog(state, 'The year is over. A new year begins — keep gardening!');
    state.year = 1;
  }
  return { grown, withered };
}

export function plotIndex(col, row) {
  return row * GRID_COLS + col;
}
