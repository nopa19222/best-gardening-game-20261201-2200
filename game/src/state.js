// Sunnybrook Garden — game state: one plain object, easy to save and to
// rebuild from a screenshot preset. Soil moisture and growth carry between
// days, so what you plant now matters tomorrow.

import { GRID_COLS, GRID_ROWS, START_COINS, START_SEEDS, SEASONS, DAYS_PER_SEASON } from './config.js';

export function emptyPlot() {
  return {
    tilled: false,
    crop: null,      // crop id or null
    growth: 0,       // watered days of growth banked
    moisture: 0,     // 0..100, drains every day
    dryDays: 0,      // consecutive days ended dry
    pest: false,     // aphids on this plot
    fertilized: 0,   // bonus growth banked from fertilizer
    withered: false,
  };
}

export function newGame(seed = 20261201) {
  const plots = [];
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) plots.push(emptyPlot());
  return {
    seed,
    day: 1,                 // day within the season, 1..DAYS_PER_SEASON
    seasonIndex: 0,         // 0 spring, 1 summer, 2 autumn, 3 winter
    year: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: {},            // crop id -> count in the basket
    fertilizer: 0,
    plots,
    selectedTool: 'water',
    selectedSeed: 'lettuce',
    weather: 'sunny',
    totalHarvests: 0,
    totalEarned: 0,
    totalPlanted: 0,
    log: ['Welcome to Sunnybrook Garden! Till a bed, plant a seed, water it.'],
    over: false,
    won: false,
    muted: false,
  };
}

export function seasonOf(state) {
  return SEASONS[state.seasonIndex];
}

export function seasonDayLabel(state) {
  const s = seasonOf(state);
  return `${s.icon} ${s.name} · Day ${state.day} of ${DAYS_PER_SEASON}`;
}

export function yearProgress(state) {
  // 0..1 across the four seasons of the current year.
  return (state.seasonIndex * DAYS_PER_SEASON + (state.day - 1)) / (DAYS_PER_SEASON * 4);
}

export function saveGame(state) {
  try {
    const { log, ...rest } = state;
    localStorage.setItem('sunnybrook-garden-save', JSON.stringify({ ...rest, log: log.slice(-6) }));
  } catch (e) { /* storage unavailable: the game still plays */ }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem('sunnybrook-garden-save');
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.plots)) return null;
    return data;
  } catch (e) {
    return null;
  }
}

export function clearSave() {
  try { localStorage.removeItem('sunnybrook-garden-save'); } catch (e) { /* ignore */ }
}
