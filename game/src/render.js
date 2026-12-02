// Sunnybrook Garden — render: everything the judge sees on the canvas.
// Beds with crops at several stages of growth, a watering can in hand,
// rain, pests and withered plants, all drawn from the state, no images.

import { CROPS, GRID_COLS, GRID_ROWS, PLOT_W, PLOT_H, GARDEN_X, GARDEN_Y, growthStage } from './config.js';
import { seasonOf } from './state.js';
import { isMature } from './simulation.js';

export function plotRect(col, row) {
  return { x: GARDEN_X + col * PLOT_W, y: GARDEN_Y + row * PLOT_H, w: PLOT_W - 10, h: PLOT_H - 10 };
}

export function plotAtPoint(x, y) {
  const col = Math.floor((x - GARDEN_X) / PLOT_W);
  const row = Math.floor((y - GARDEN_Y) / PLOT_H);
  if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return -1;
  return row * GRID_COLS + col;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawLeaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size / 3, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// One crop, drawn by growth stage. Sprout, growing, almost, mature.
export function drawCrop(ctx, cropId, stage, cx, baseY, mature, t) {
  const crop = CROPS[cropId];
  const sway = Math.sin(t / 500 + cx) * 2;
  ctx.save();
  ctx.translate(cx + sway, baseY);
  if (stage === 0) {
    // Sprout: two tiny leaves.
    drawLeaf(ctx, -4, -6, 12, -0.5, '#7ed957');
    drawLeaf(ctx, 4, -6, 12, 0.5, '#5cbf4a');
  } else if (stage === 1) {
    // Growing: stem with leaves.
    ctx.strokeStyle = '#3f9e3a';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -26); ctx.stroke();
    drawLeaf(ctx, -6, -14, 18, -0.7, '#58b368');
    drawLeaf(ctx, 6, -20, 18, 0.7, '#6cc977');
    drawLeaf(ctx, 0, -28, 14, 0, '#7ed957');
  } else if (stage === 2) {
    // Almost there: bushy plant, first buds.
    ctx.strokeStyle = '#35852f';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -36); ctx.stroke();
    drawLeaf(ctx, -10, -18, 24, -0.8, '#4da85a');
    drawLeaf(ctx, 10, -24, 24, 0.8, '#63c06e');
    drawLeaf(ctx, -4, -34, 20, -0.3, '#7ed957');
    drawLeaf(ctx, 5, -38, 16, 0.4, '#8fe07a');
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.arc(0, -42, 4, 0, Math.PI * 2); ctx.fill();
  } else {
    // Mature: full plant with its fruit or flower, gently bobbing.
    const bob = Math.sin(t / 350) * 1.5;
    ctx.strokeStyle = '#2f7d2a';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -44); ctx.stroke();
    drawLeaf(ctx, -12, -22, 26, -0.8, '#4da85a');
    drawLeaf(ctx, 12, -28, 26, 0.8, '#63c06e');
    drawLeaf(ctx, 0, -40, 20, 0, '#7ed957');
    ctx.translate(0, bob);
    if (cropId === 'sunflower') {
      ctx.fillStyle = '#8a5a2b';
      ctx.beginPath(); ctx.arc(0, -52, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f2c200';
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 15, -52 + Math.sin(a) * 15, 7, 4, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#5a3a1a';
      ctx.beginPath(); ctx.arc(0, -52, 7, 0, Math.PI * 2); ctx.fill();
    } else if (cropId === 'pumpkin') {
      ctx.fillStyle = '#e8762b';
      ctx.beginPath(); ctx.ellipse(0, -14, 22, 17, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c85f1a';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-8, -28); ctx.quadraticCurveTo(-10, -14, -8, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, -28); ctx.quadraticCurveTo(10, -14, 8, 0); ctx.stroke();
      ctx.strokeStyle = '#2f7d2a';
      ctx.beginPath(); ctx.moveTo(0, -30); ctx.quadraticCurveTo(4, -38, 10, -38); ctx.stroke();
    } else if (cropId === 'corn') {
      ctx.fillStyle = '#3f9e3a';
      ctx.beginPath(); ctx.ellipse(-8, -40, 6, 22, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(8, -40, 6, 22, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f2d13c';
      roundRect(ctx, -6, -58, 12, 26, 5);
      ctx.fill();
      ctx.fillStyle = '#c9a92a';
      for (let yy = -54; yy < -34; yy += 6) { ctx.fillRect(-5, yy, 10, 1); }
    } else {
      // Berries, roots and leafy heads: a cluster of fruit.
      const fruits = cropId === 'lettuce' ? 0 : 3;
      if (cropId === 'lettuce') {
        ctx.fillStyle = '#58b368';
        ctx.beginPath(); ctx.arc(-6, -12, 12, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(6, -12, 12, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(0, -20, 13, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#7ed957';
        ctx.beginPath(); ctx.arc(0, -22, 8, 0, Math.PI * 2); ctx.fill();
      } else if (cropId === 'carrot') {
        ctx.fillStyle = '#e8762b';
        ctx.beginPath(); ctx.moveTo(-7, -18); ctx.lineTo(7, -18); ctx.lineTo(0, 2); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#c85f1a';
        ctx.fillRect(-4, -12, 8, 2); ctx.fillRect(-2, -6, 5, 2);
      } else {
        const spots = [[-9, -46], [9, -50], [0, -56]];
        for (const [fx, fy] of spots) {
          ctx.fillStyle = crop.color;
          ctx.beginPath(); ctx.arc(fx, fy, 7, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.35)';
          ctx.beginPath(); ctx.arc(fx - 2, fy - 2, 2, 0, Math.PI * 2); ctx.fill();
        }
      }
      void fruits;
    }
  }
  ctx.restore();
}

function drawPest(ctx, cx, y, t) {
  const wiggle = Math.sin(t / 120 + cx) * 3;
  ctx.save();
  ctx.translate(cx + wiggle, y);
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath(); ctx.ellipse(0, 0, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 2;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(s * 6, -3); ctx.lineTo(s * 12, -8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 6, 3); ctx.lineTo(s * 12, 8); ctx.stroke();
  }
  ctx.fillStyle = '#ff5a5a';
  ctx.beginPath(); ctx.arc(-3, -2, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(3, -2, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawWateringCan(ctx, x, y, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  // A blue watering can in hand, spout tilted down.
  ctx.fillStyle = '#3f8fd2';
  roundRect(ctx, -16, -14, 30, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#2f6da8';
  ctx.fillRect(-16, -14, 30, 6);
  ctx.strokeStyle = '#2f6da8';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(14, -6); ctx.lineTo(30, 4); ctx.stroke();
  ctx.fillStyle = '#2f6da8';
  ctx.beginPath(); ctx.arc(32, 6, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2f6da8';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-16, -8); ctx.quadraticCurveTo(-28, -8, -26, 4); ctx.stroke();
  ctx.restore();
}

export function renderGarden(ctx, state, hover, mouse, t) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  const season = seasonOf(state);

  // Sky and grass.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, season.sky);
  sky.addColorStop(1, '#8fce6e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Soft sun and drifting clouds.
  ctx.fillStyle = 'rgba(255, 236, 150, 0.9)';
  ctx.beginPath(); ctx.arc(W - 70, 46, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  const cloudX = (t / 40) % (W + 200) - 100;
  for (const [cx, cy, s] of [[cloudX, 60, 1], [cloudX + 260, 90, 0.7]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 42 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 24 * s, cy + 4, 30 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Garden beds.
  state.plots.forEach((plot, i) => {
    const col = i % GRID_COLS;
    const row = Math.floor(i / GRID_COLS);
    const r = plotRect(col, row);
    const isHover = hover === i;

    // Soil: tilled dark, untilled grassy.
    ctx.fillStyle = plot.tilled ? (plot.moisture > 40 ? '#5a3d24' : '#7a5230') : '#6faf4e';
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    if (!plot.tilled) {
      ctx.fillStyle = '#5c9e42';
      for (let g = 0; g < 5; g++) {
        const gx = r.x + 14 + g * 24;
        ctx.beginPath(); ctx.moveTo(gx, r.y + r.h - 12); ctx.lineTo(gx + 4, r.y + r.h - 26); ctx.lineTo(gx + 8, r.y + r.h - 12); ctx.fill();
      }
    } else {
      // Furrow lines.
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 3;
      for (let f = 1; f <= 3; f++) {
        ctx.beginPath(); ctx.moveTo(r.x + 10, r.y + (r.h / 4) * f); ctx.lineTo(r.x + r.w - 10, r.y + (r.h / 4) * f); ctx.stroke();
      }
      // Moisture sheen.
      if (plot.moisture > 40) {
        ctx.fillStyle = 'rgba(90,160,255,0.18)';
        roundRect(ctx, r.x, r.y, r.w, r.h, 12);
        ctx.fill();
      }
    }

    const cx = r.x + r.w / 2;
    const baseY = r.y + r.h - 16;

    if (plot.withered) {
      ctx.strokeStyle = '#8a6a3a';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx - 8, baseY); ctx.lineTo(cx - 2, baseY - 30); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 6, baseY); ctx.lineTo(cx + 2, baseY - 24); ctx.stroke();
      ctx.fillStyle = '#a8874f';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🥀 withered', cx, r.y + 22);
    } else if (plot.crop) {
      const stage = growthStage(plot.crop, plot.growth);
      drawCrop(ctx, plot.crop, stage, cx, baseY, isMature(plot), t);
      if (isMature(plot)) {
        // Golden glow + ready label.
        ctx.fillStyle = 'rgba(255, 214, 64, 0.9)';
        ctx.font = 'bold 13px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✓ ready!', cx, r.y + 20);
      } else {
        // Growth pips.
        const total = CROPS[plot.crop].growDays;
        for (let d = 0; d < total; d++) {
          ctx.fillStyle = d < plot.growth ? '#ffd640' : 'rgba(255,255,255,0.45)';
          ctx.beginPath(); ctx.arc(r.x + 18 + d * 12, r.y + 16, 4, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (plot.pest) drawPest(ctx, cx + 34, r.y + r.h - 34, t);
      if (plot.moisture <= 0 && !isMature(plot)) {
        ctx.fillStyle = '#c96a2e';
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('💧 thirsty!', cx, r.y + r.h - 6);
      }
    } else if (plot.tilled) {
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.font = '13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('tilled — plant a seed', cx, r.y + r.h / 2 + 5);
    }

    if (isHover) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 14);
      ctx.stroke();
    }
  });

  // Rain streaks.
  if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(120,170,255,0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const rx = (i * 97 + (t / 8)) % W;
      const ry = (i * 53 + (t / 3)) % H;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 16); ctx.stroke();
    }
  }

  // The watering can in hand follows the mouse.
  if (state.selectedTool === 'water' && mouse) {
    drawWateringCan(ctx, mouse.x, mouse.y - 8, -0.25);
    if (mouse.down) {
      ctx.fillStyle = 'rgba(90,160,255,0.85)';
      for (let d = 0; d < 7; d++) {
        const dx = 34 + d * 4;
        const dy = 16 + ((t / 12 + d * 17) % 40);
        ctx.beginPath(); ctx.arc(mouse.x + dx, mouse.y + dy, 2.5, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  // Cursor hint for the other tools.
  if (mouse && state.selectedTool !== 'water') {
    const icons = { hoe: '⛏️', seeds: '🌱', harvest: '🧺', fertilizer: '✨', shovel: '🪏' };
    ctx.font = '26px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(icons[state.selectedTool] || '', mouse.x - 12, mouse.y + 8);
  }
}
