// Sunnybrook Garden — input: mouse and keyboard for the garden canvas.
// Click a bed to use the selected tool; keys 1-6 switch tools, Space ends
// the day, S sells the harvest, M mutes.

import { TOOLS, TOOL_IDS } from './config.js';
import { plotAtPoint } from './render.js';
import { tillPlot, plantSeed, waterPlot, harvestPlot, fertilizePlot, shovelPlot } from './simulation.js';

export function applyTool(state, index) {
  switch (state.selectedTool) {
    case 'hoe': return tillPlot(state, index);
    case 'seeds': return plantSeed(state, index);
    case 'water': return waterPlot(state, index);
    case 'harvest': return harvestPlot(state, index);
    case 'fertilizer': return fertilizePlot(state, index);
    case 'shovel': return shovelPlot(state, index);
    default: return { ok: false, message: '' };
  }
}

export function bindInput(canvas, hooks) {
  // hooks: { state, onAction(result), onEndDay(), onHover(index), onMouse(pos) }
  const mouse = { x: 0, y: 0, down: false };

  function canvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = canvasPos(e);
    mouse.x = p.x;
    mouse.y = p.y;
    hooks.onMouse({ ...mouse });
    hooks.onHover(plotAtPoint(p.x, p.y));
  });

  canvas.addEventListener('mousedown', (e) => {
    const p = canvasPos(e);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.down = true;
    hooks.onMouse({ ...mouse });
    const idx = plotAtPoint(p.x, p.y);
    if (idx >= 0) {
      const result = applyTool(hooks.state, idx);
      hooks.onAction(result);
    }
  });

  window.addEventListener('mouseup', () => {
    mouse.down = false;
    hooks.onMouse({ ...mouse });
  });

  canvas.addEventListener('mouseleave', () => {
    hooks.onHover(-1);
    hooks.onMouse(null);
  });

  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON')) return;
    const tool = TOOL_IDS.find((id) => TOOLS[id].key === e.key);
    if (tool) {
      hooks.state.selectedTool = tool;
      hooks.onAction({ ok: true, message: `${TOOLS[tool].icon} ${TOOLS[tool].name} selected. ${TOOLS[tool].desc}`, silent: true });
      hooks.onToolChange();
      return;
    }
    if (e.code === 'Space') {
      e.preventDefault();
      hooks.onEndDay();
    }
  });

  return mouse;
}
