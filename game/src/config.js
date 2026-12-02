// Sunnybrook Garden — crop, season, tool and economy configuration.
// Every number here is a design decision of this game: no crop, price or
// season here is copied from another game.

export const GRID_COLS = 6;
export const GRID_ROWS = 4;
export const PLOT_W = 148;
export const PLOT_H = 128;
export const GARDEN_X = 16;
export const GARDEN_Y = 16;

export const DAYS_PER_SEASON = 10;
export const SEASONS = [
  { id: 'spring', name: 'Spring', icon: '🌸', color: '#7ec850', sky: '#bfe8a8', bonus: ['lettuce', 'strawberry', 'carrot'] },
  { id: 'summer', name: 'Summer', icon: '☀️', color: '#e8a13c', sky: '#ffe9a8', bonus: ['tomato', 'corn', 'sunflower'] },
  { id: 'autumn', name: 'Autumn', icon: '🍂', color: '#c96a2e', sky: '#f2c48d', bonus: ['pumpkin', 'blueberry', 'carrot'] },
  { id: 'winter', name: 'Winter', icon: '❄️', color: '#7fa8c9', sky: '#d7e6f2', bonus: ['carrot', 'lettuce'] },
];

// A crop pays off on its own schedule: fast cheap greens, slow rich fruit.
// growDays = watered days needed to mature. yield = crops per harvest.
// seasonBonus: +1 growth per day when planted in a listed season.
export const CROPS = {
  lettuce:    { name: 'Lettuce',    icon: '🥬', color: '#58b368', growDays: 2, seedPrice: 3,  sellPrice: 7,  yield: 2, seasons: ['spring', 'winter'], desc: 'Fast and forgiving. Ready in 2 watered days.' },
  carrot:     { name: 'Carrot',     icon: '🥕', color: '#e8762b', growDays: 3, seedPrice: 5,  sellPrice: 12, yield: 2, seasons: ['spring', 'autumn', 'winter'], desc: 'Hardy roots. Grows in almost any season.' },
  strawberry: { name: 'Strawberry', icon: '🍓', color: '#e63956', growDays: 4, seedPrice: 8,  sellPrice: 20, yield: 3, seasons: ['spring'], desc: 'Sweet spring berries. Three per plant.' },
  sunflower:  { name: 'Sunflower',  icon: '🌻', color: '#f2c200', growDays: 4, seedPrice: 9,  sellPrice: 22, yield: 1, seasons: ['summer'], desc: 'Tall summer gold. Also drops a free seed.' },
  tomato:     { name: 'Tomato',     icon: '🍅', color: '#d92b2b', growDays: 5, seedPrice: 12, sellPrice: 30, yield: 3, seasons: ['summer'], desc: 'Summer staple. Heavy yielder, thirsty.' },
  corn:       { name: 'Corn',       icon: '🌽', color: '#f2d13c', growDays: 6, seedPrice: 14, sellPrice: 38, yield: 2, seasons: ['summer'], desc: 'Tall and slow. Worth the wait.' },
  blueberry:  { name: 'Blueberry',  icon: '🫐', color: '#4a5fc1', growDays: 6, seedPrice: 16, sellPrice: 45, yield: 3, seasons: ['autumn'], desc: 'Autumn bushes. Three baskets a plant.' },
  pumpkin:    { name: 'Pumpkin',    icon: '🎃', color: '#e8762b', growDays: 7, seedPrice: 20, sellPrice: 60, yield: 1, seasons: ['autumn'], desc: 'The autumn jackpot. One big fruit.' },
};

export const CROP_IDS = Object.keys(CROPS);

// Growth stages shown on the beds: 0 sprout, 1 growing, 2 almost, 3 mature.
export function growthStage(crop, growth) {
  if (growth <= 0) return 0;
  const frac = growth / CROPS[crop].growDays;
  if (frac < 0.35) return 0;
  if (frac < 0.7) return 1;
  if (frac < 1) return 2;
  return 3;
}

export const TOOLS = {
  hoe:        { name: 'Hoe',          icon: '⛏️', key: '1', desc: 'Till bare soil so it can be planted.' },
  seeds:      { name: 'Seeds',        icon: '🌱', key: '2', desc: 'Plant the selected seed in tilled soil.' },
  water:      { name: 'Watering Can', icon: '💧', key: '3', desc: 'Water a bed. Crops only grow on wet days.' },
  harvest:    { name: 'Harvest',      icon: '🧺', key: '4', desc: 'Pick a mature crop into your basket.' },
  fertilizer: { name: 'Fertilizer',   icon: '✨', key: '5', desc: 'Boost a crop +2 growth. Bought in the shop.' },
  shovel:     { name: 'Shovel',       icon: '🪏', key: '6', desc: 'Clear a withered crop or chase off pests.' },
};
export const TOOL_IDS = Object.keys(TOOLS);

export const FERTILIZER_PRICE = 25;
export const START_COINS = 120;
export const START_SEEDS = { lettuce: 4, carrot: 3, strawberry: 2 };
export const COIN_GOAL = 1000;
export const HARVEST_GOAL = 40;

export const RANKS = [
  { at: 0,  title: 'Sprout' },
  { at: 5,  title: 'Seedling' },
  { at: 12, title: 'Gardener' },
  { at: 25, title: 'Green Thumb' },
  { at: 40, title: 'Master Gardener' },
];

export function rankFor(harvests) {
  let rank = RANKS[0];
  for (const r of RANKS) if (harvests >= r.at) rank = r;
  return rank;
}

export const WEATHER = {
  sunny:  { name: 'Sunny',  icon: '☀️', weight: 55 },
  cloudy: { name: 'Cloudy', icon: '⛅', weight: 25 },
  rain:   { name: 'Rainy',  icon: '🌧️', weight: 20 },
};
