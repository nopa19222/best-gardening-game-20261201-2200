// Sunnybrook Garden — main: bootstrap, game loop and wiring.
// Loads a saved garden or a screenshot preset, then runs the loop:
// render the beds, update the HUD, save after every day.

import { newGame, loadGame, saveGame, clearSave } from './state.js';
import { renderGarden } from './render.js';
import { bindInput } from './input.js';
import { buildHud, updateHud } from './hud.js';
import { endDay, buySeed, buyFertilizer, sellHarvest, pushLog } from './simulation.js';
import { playSound } from './audio.js';
import { applyShot, readShotParams } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

let state;
let hover = -1;
let mouse = null;

function announce(msg) {
  statusEl.textContent = msg;
}

function refresh() {
  window.__garden = state; // play-test hook: lets automation read the live state
  updateHud(state);
}

function onAction(result) {
  if (result.message) {
    if (!result.silent) pushLog(state, result.message);
    announce(result.message);
  }
  if (result.sound) playSound(result.sound, state.muted);
  else if (!result.ok && result.message) playSound('error', state.muted);
  refresh();
}

function onEndDay() {
  if (state.over) return;
  const r = endDay(state);
  playSound('day', state.muted);
  announce(`Day ends. ${r.grown} crops grew.`);
  saveGame(state);
  refresh();
}

bindInput(canvas, {
  get state() { return state; },
  onAction,
  onEndDay,
  onHover: (i) => { hover = i; },
  onMouse: (m) => { mouse = m; },
  onToolChange: refresh,
});

buildHud(state, {
  onTool: (id) => {
    state.selectedTool = id;
    onAction({ ok: true, message: '', silent: true });
    refresh();
  },
  onSeed: (id) => {
    state.selectedSeed = id;
    state.selectedTool = 'seeds';
    refresh();
  },
  onBuySeed: (id) => onAction(buySeed(state, id)),
  onBuyFertilizer: () => onAction(buyFertilizer(state)),
  onSell: () => onAction(sellHarvest(state)),
  onEndDay,
  onNewGame: () => {
    clearSave();
    state = newGame(Date.now() % 100000);
    pushLog(state, 'A fresh garden! Till a bed, plant a seed, water it.');
    refresh();
  },
  onMute: () => {
    state.muted = !state.muted;
    refresh();
  },
});

// Start: a screenshot preset wins over a save, a save wins over a fresh game.
const params = readShotParams();
const saved = loadGame();
if (params.shot) {
  state = newGame(params.seed || 20261201);
  applyShot(state, params.shot);
} else if (saved) {
  state = { ...newGame(), ...saved };
  pushLog(state, 'Welcome back! Your garden waited for you.');
} else {
  state = newGame();
}
refresh();

let last = 0;
function loop(t) {
  renderGarden(ctx, state, hover, mouse, t);
  requestAnimationFrame(loop);
  void last;
}
requestAnimationFrame(loop);
