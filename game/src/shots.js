// Sunnybrook Garden — shots: deterministic garden setups for screenshots.
// ?shot=start|play|harvest|summer&seed=N rebuilds the same garden every
// time, so the screenshots are real renders of the game's own code.

import { CROPS } from './config.js';
import { newGame, emptyPlot } from './state.js';

function setPlot(state, i, { crop, growth, moisture = 100, pest = false }) {
  const p = state.plots[i];
  p.tilled = true;
  p.crop = crop;
  p.growth = growth;
  p.moisture = moisture;
  p.pest = pest;
  p.withered = false;
  p.dryDays = 0;
}

function fillSeeds(state, counts) {
  state.seeds = { ...counts };
}

export function applyShot(state, name) {
  const fresh = newGame(state.seed);
  Object.assign(state, fresh);

  if (name === 'start') {
    // Spring Day 1: fresh tilled beds, a full seed pouch, watering can ready.
    for (let i = 0; i < 24; i++) state.plots[i].tilled = true;
    state.plots[0].moisture = 100;
    state.day = 1;
    state.seasonIndex = 0;
    state.coins = 120;
    state.weather = 'sunny';
    state.selectedTool = 'water';
    state.selectedSeed = 'strawberry';
    fillSeeds(state, { lettuce: 4, carrot: 3, strawberry: 2, tomato: 2 });
    state.log = ['Welcome to Sunnybrook Garden! Till a bed, plant a seed, water it.'];
  } else if (name === 'play') {
    // Spring Day 5: beds at every stage of growth, watering can in hand.
    state.day = 5;
    state.seasonIndex = 0;
    state.coins = 245;
    state.weather = 'sunny';
    state.selectedTool = 'water';
    state.selectedSeed = 'tomato';
    fillSeeds(state, { lettuce: 2, carrot: 2, strawberry: 1, tomato: 3, corn: 2, sunflower: 1 });
    state.harvest = { lettuce: 4, carrot: 2 };
    state.totalHarvests = 6;
    state.totalEarned = 74;
    state.totalPlanted = 14;
    setPlot(state, 0, { crop: 'lettuce', growth: 1, moisture: 100 });
    setPlot(state, 1, { crop: 'lettuce', growth: 2, moisture: 80 });
    setPlot(state, 2, { crop: 'carrot', growth: 1, moisture: 100 });
    setPlot(state, 3, { crop: 'carrot', growth: 3, moisture: 60 });
    setPlot(state, 4, { crop: 'strawberry', growth: 2, moisture: 100 });
    setPlot(state, 5, { crop: 'strawberry', growth: 4, moisture: 90 });
    setPlot(state, 6, { crop: 'tomato', growth: 2, moisture: 100 });
    setPlot(state, 7, { crop: 'tomato', growth: 4, moisture: 70 });
    setPlot(state, 8, { crop: 'corn', growth: 3, moisture: 100 });
    setPlot(state, 9, { crop: 'sunflower', growth: 4, moisture: 100 });
    setPlot(state, 10, { crop: 'lettuce', growth: 0, moisture: 100 });
    setPlot(state, 11, { crop: 'carrot', growth: 2, moisture: 0 });
    state.plots[12].tilled = true;
    state.plots[12].moisture = 100;
    state.plots[13].tilled = true;
    state.plots[13].moisture = 40;
    state.plots[14].tilled = true;
    state.log = ['Spring Day 5 — the beds are buzzing. Water the thirsty carrot!'];
  } else if (name === 'harvest') {
    // Autumn Day 8: pumpkins and blueberries ripe, basket full, coins high.
    state.day = 8;
    state.seasonIndex = 2;
    state.coins = 620;
    state.weather = 'cloudy';
    state.selectedTool = 'harvest';
    state.selectedSeed = 'pumpkin';
    fillSeeds(state, { pumpkin: 2, blueberry: 3, carrot: 4 });
    state.harvest = { pumpkin: 3, blueberry: 9, tomato: 6, corn: 4 };
    state.totalHarvests = 38;
    state.totalEarned = 512;
    state.totalPlanted = 46;
    state.fertilizer = 1;
    setPlot(state, 0, { crop: 'pumpkin', growth: 7, moisture: 80 });
    setPlot(state, 1, { crop: 'pumpkin', growth: 7, moisture: 80 });
    setPlot(state, 2, { crop: 'pumpkin', growth: 5, moisture: 100 });
    setPlot(state, 3, { crop: 'blueberry', growth: 6, moisture: 90 });
    setPlot(state, 4, { crop: 'blueberry', growth: 6, moisture: 90 });
    setPlot(state, 5, { crop: 'blueberry', growth: 4, moisture: 100 });
    setPlot(state, 6, { crop: 'carrot', growth: 3, moisture: 70 });
    setPlot(state, 7, { crop: 'carrot', growth: 3, moisture: 70 });
    setPlot(state, 8, { crop: 'corn', growth: 6, moisture: 60 });
    setPlot(state, 9, { crop: 'tomato', growth: 5, moisture: 60 });
    setPlot(state, 10, { crop: 'lettuce', growth: 2, moisture: 100 });
    setPlot(state, 11, { crop: 'strawberry', growth: 4, moisture: 100 });
    state.plots[12].tilled = true;
    state.plots[12].moisture = 100;
    state.plots[13].tilled = true;
    state.log = ['Autumn Day 8 — pumpkins are ripe! Harvest them before the frost.'];
  } else if (name === 'summer') {
    // Summer Day 3: rain waters the beds, tomatoes climb, aphids visit.
    state.day = 3;
    state.seasonIndex = 1;
    state.coins = 380;
    state.weather = 'rain';
    state.selectedTool = 'water';
    state.selectedSeed = 'corn';
    fillSeeds(state, { tomato: 3, corn: 2, sunflower: 2, lettuce: 1 });
    state.harvest = { strawberry: 6, lettuce: 4 };
    state.totalHarvests = 10;
    state.totalEarned = 148;
    state.totalPlanted = 22;
    setPlot(state, 0, { crop: 'tomato', growth: 3, moisture: 100 });
    setPlot(state, 1, { crop: 'tomato', growth: 5, moisture: 100 });
    setPlot(state, 2, { crop: 'tomato', growth: 2, moisture: 100, pest: true });
    setPlot(state, 3, { crop: 'corn', growth: 4, moisture: 100 });
    setPlot(state, 4, { crop: 'corn', growth: 6, moisture: 100 });
    setPlot(state, 5, { crop: 'sunflower', growth: 4, moisture: 100 });
    setPlot(state, 6, { crop: 'sunflower', growth: 2, moisture: 100 });
    setPlot(state, 7, { crop: 'carrot', growth: 3, moisture: 100 });
    setPlot(state, 8, { crop: 'lettuce', growth: 2, moisture: 100 });
    setPlot(state, 9, { crop: 'strawberry', growth: 4, moisture: 100 });
    state.plots[10].tilled = true;
    state.plots[10].moisture = 100;
    state.plots[11].tilled = true;
    state.plots[11].moisture = 100;
    state.log = ['Rainy Summer Day 3 — free watering! Shovel the aphids off the tomato.'];
  }
  return state;
}

export function readShotParams() {
  const q = new URLSearchParams(window.location.search);
  return { shot: q.get('shot'), seed: q.get('seed') ? parseInt(q.get('seed'), 10) : null };
}

export { CROPS, emptyPlot };
