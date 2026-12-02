// Bottom HUD and overlay screens for Terrace & Tide: the seed tray with
// six glowing packets, the harvest basket chip, the watering-can gauge,
// plus title, shop, day summary and Solstice Feast overlays. Everything
// lives in thin strips so the terraces keep the whole frame.

import { CROPS, cropById, feastRating } from './crops.js';
import { drawCropIcon } from './render-crops.js';
import { basketTotalCount, basketValue } from './market-boat.js';

export const TRAY_Y = 638;
export const SEED_PACKET_RECTS = CROPS.map((crop, i) => ({
  cropId: crop.id,
  x: 16 + i * 118,
  y: TRAY_Y + 16,
  w: 108,
  h: 58,
}));
export const BASKET_RECT = { x: 740, y: TRAY_Y + 8, w: 210, h: 66 };
export const CAN_GAUGE_RECT = { x: 966, y: TRAY_Y + 8, w: 150, h: 66 };
export const HINT_RECT = { x: 1128, y: TRAY_Y + 8, w: 140, h: 66 };

export const SHOP_ITEMS = [
  { id: 'seed-sunmelon', label: 'Sunmelon seeds x2', price: 14, kind: 'seed', cropId: 'sunmelon', amount: 2 },
  { id: 'seed-starberry', label: 'Starberry seeds x2', price: 12, kind: 'seed', cropId: 'starberry', amount: 2 },
  { id: 'seed-tidebean', label: 'Tidebean seeds x2', price: 9, kind: 'seed', cropId: 'tidebean', amount: 2 },
  { id: 'seed-honeywheat', label: 'Honeywheat seeds x2', price: 7, kind: 'seed', cropId: 'honeywheat', amount: 2 },
  { id: 'seed-emberpepper', label: 'Emberpepper seeds x2', price: 11, kind: 'seed', cropId: 'emberpepper', amount: 2 },
  { id: 'seed-frostplum', label: 'Frostplum seeds x2', price: 16, kind: 'seed', cropId: 'frostplum', amount: 2 },
  { id: 'big-can', label: 'Big Watering Can', price: 40, kind: 'upgrade', upgrade: 'bigCan' },
  { id: 'auto-sluice', label: 'Auto Sluice Gate', price: 50, kind: 'upgrade', upgrade: 'autoSluice' },
  { id: 'beehive', label: 'Extra Beehive', price: 45, kind: 'upgrade', upgrade: 'beehive' },
  { id: 'greenhouse-glass', label: 'Greenhouse Glass', price: 60, kind: 'upgrade', upgrade: 'greenhouseGlass' },
  { id: 'compost-pack', label: 'Compost x3', price: 15, kind: 'compost', amount: 3 },
];

export function shopItemRects() {
  return SHOP_ITEMS.map((item, i) => ({
    itemId: item.id,
    x: 340,
    y: 150 + i * 40,
    w: 600,
    h: 34,
  }));
}

export function drawSeedTray(ctx, state) {
  ctx.fillStyle = 'rgba(38,32,24,0.94)';
  ctx.fillRect(0, TRAY_Y, 1280, 82);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SEEDS  (keys 1-6)', 16, TRAY_Y + 13);

  SEED_PACKET_RECTS.forEach((rect, i) => {
    const crop = CROPS[i];
    const selected = state.selectedSeedIndex === i;
    const count = state.seeds[i];
    ctx.save();
    if (selected) {
      ctx.shadowColor = '#ffd23c';
      ctx.shadowBlur = 12;
    }
    ctx.fillStyle = selected ? '#fff3c4' : 'rgba(255,252,244,0.92)';
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y + 6, rect.w, rect.h - 8, 9);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = selected ? '#e0a81c' : '#b8a888';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y + 6, rect.w, rect.h - 8, 9);
    ctx.stroke();
    drawCropIcon(ctx, crop, rect.x + 19, rect.y + 28, 9);
    ctx.fillStyle = '#3a2c1c';
    ctx.font = 'bold 10.5px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.name, rect.x + 33, rect.y + 27);
    ctx.font = 'bold 12.5px system-ui, sans-serif';
    ctx.fillStyle = count > 0 ? '#2f7d4f' : '#b03a2e';
    ctx.fillText(`x ${count}`, rect.x + 33, rect.y + 45);
    ctx.fillStyle = '#8a7a5c';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.fillText(String(i + 1), rect.x + 8, rect.y + 20);
  });

  drawBasketChip(ctx, state);
  drawCanGauge(ctx, state);

  ctx.fillStyle = '#cfd8c3';
  ctx.font = '11.5px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const hints = ['Click bed: tend', 'E tend  F sell', 'B shop  P pause', 'C compost  G sluice'];
  hints.forEach((line, i) => ctx.fillText(line, HINT_RECT.x + 4, HINT_RECT.y + 18 + i * 15));
}

export function drawBasketChip(ctx, state) {
  const rect = BASKET_RECT;
  ctx.fillStyle = 'rgba(255,252,244,0.94)';
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y + 6, rect.w, rect.h - 8, 9);
  ctx.fill();
  ctx.strokeStyle = '#b8a888';
  ctx.stroke();
  // Woven basket.
  ctx.fillStyle = '#b07d3c';
  ctx.beginPath();
  ctx.moveTo(rect.x + 14, rect.y + 28);
  ctx.lineTo(rect.x + 52, rect.y + 28);
  ctx.lineTo(rect.x + 46, rect.y + 56);
  ctx.lineTo(rect.x + 20, rect.y + 56);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(rect.x + 33, rect.y + 28, 17, Math.PI, 0);
  ctx.stroke();
  const total = basketTotalCount(state.basket);
  ctx.fillStyle = '#3a2c1c';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Basket: ${total}`, rect.x + 62, rect.y + 30);
  ctx.font = '11.5px system-ui, sans-serif';
  ctx.fillStyle = '#6b5a3e';
  ctx.fillText(total > 0 ? `worth ${basketValue(state.basket, state.seasonId)}c at boat` : 'harvest ripe beds', rect.x + 62, rect.y + 45);
  let iconX = rect.x + 62;
  for (const [cropId, count] of Object.entries(state.basket)) {
    if (count <= 0) continue;
    const crop = cropById(cropId);
    drawCropIcon(ctx, crop, iconX + 7, rect.y + 57, 6);
    ctx.fillStyle = '#3a2c1c';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.fillText(`x${count}`, iconX + 15, rect.y + 61);
    iconX += 42;
    if (iconX > rect.x + rect.w - 40) break;
  }
}

export function drawCanGauge(ctx, state) {
  const rect = CAN_GAUGE_RECT;
  ctx.fillStyle = 'rgba(255,252,244,0.94)';
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y + 6, rect.w, rect.h - 8, 9);
  ctx.fill();
  ctx.strokeStyle = '#b8a888';
  ctx.stroke();
  ctx.fillStyle = '#2ec4b6';
  ctx.beginPath();
  ctx.roundRect(rect.x + 12, rect.y + 24, 26, 24, 5);
  ctx.fill();
  ctx.strokeStyle = '#178f82';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(rect.x + 36, rect.y + 30);
  ctx.lineTo(rect.x + 48, rect.y + 22);
  ctx.stroke();
  ctx.fillStyle = '#3a2c1c';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Watering can', rect.x + 56, rect.y + 28);
  const fraction = state.canCapacity > 0 ? state.canWater / state.canCapacity : 0;
  ctx.fillStyle = '#d8e4ea';
  ctx.beginPath();
  ctx.roundRect(rect.x + 56, rect.y + 36, 82, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#4fc3e8';
  ctx.beginPath();
  ctx.roundRect(rect.x + 56, rect.y + 36, 82 * fraction, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#3a2c1c';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText(`${state.canWater}/${state.canCapacity}`, rect.x + 56, rect.y + 62);
}

export function drawToast(ctx, state) {
  if (!state.toast || state.toastTimer <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, state.toastTimer);
  ctx.font = 'bold 17px system-ui, sans-serif';
  const width = ctx.measureText(state.toast).width + 36;
  const x = (1280 - width) / 2;
  ctx.fillStyle = 'rgba(38,32,24,0.92)';
  ctx.beginPath();
  ctx.roundRect(x, 600, width, 32, 16);
  ctx.fill();
  ctx.fillStyle = '#fff6e3';
  ctx.textAlign = 'center';
  ctx.fillText(state.toast, 640, 622);
  ctx.restore();
}

export function drawTitleScreen(ctx, state, timeSeconds) {
  ctx.save();
  ctx.fillStyle = 'rgba(30,24,16,0.42)';
  ctx.fillRect(0, 54, 1280, 584);
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#fff6e3';
  ctx.font = 'bold 92px Georgia, serif';
  ctx.fillText('TERRACE & TIDE', 640, 240);
  ctx.shadowBlur = 6;
  ctx.font = 'italic 30px Georgia, serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('The Cliffside Garden', 640, 290);
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillStyle = '#fff6e3';
  ctx.fillText('Grow six strange crops across four seasons. Fill the market boat.', 640, 336);
  ctx.fillText('Earn your place at the Solstice Feast.', 640, 364);
  const pulse = 0.75 + Math.sin(timeSeconds * 3) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.font = 'bold 27px system-ui, sans-serif';
  ctx.fillStyle = '#ffd23c';
  ctx.fillText('Press Enter to garden', 640, 440);
  ctx.globalAlpha = 1;
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#e8e4d8';
  ctx.fillText('WASD / arrows move · click a bed to tend it · 1-6 seeds · E tend · F sell · B shop · P pause', 640, 484);
  ctx.restore();
}

export function drawShopOverlay(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(24,20,14,0.72)';
  ctx.fillRect(0, 54, 1280, 584);
  ctx.fillStyle = '#fffaf0';
  ctx.beginPath();
  ctx.roundRect(300, 96, 680, 520, 18);
  ctx.fill();
  ctx.fillStyle = '#3a2c1c';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Market Boat Shop', 340, 136);
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillStyle = '#b07d10';
  ctx.textAlign = 'right';
  ctx.fillText(`${state.coins} coins`, 940, 136);
  const rects = shopItemRects();
  SHOP_ITEMS.forEach((item, i) => {
    const rect = rects[i];
    const owned = item.kind === 'upgrade' && state.upgrades[item.upgrade];
    const affordable = state.coins >= item.price && !owned;
    ctx.fillStyle = owned ? '#dfe8d8' : affordable ? '#fff3c4' : '#f0e9da';
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 8);
    ctx.fill();
    ctx.strokeStyle = '#c9b896';
    ctx.stroke();
    ctx.fillStyle = '#3a2c1c';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(item.label, rect.x + 14, rect.y + 23);
    ctx.textAlign = 'right';
    ctx.fillStyle = owned ? '#2f7d4f' : affordable ? '#b07d10' : '#b03a2e';
    ctx.fillText(owned ? 'OWNED' : `${item.price}c`, rect.x + rect.w - 14, rect.y + 23);
  });
  ctx.fillStyle = '#6b5a3e';
  ctx.font = '14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Click an item to buy · B or Esc to close', 640, 600);
  ctx.restore();
}

export function drawDaySummary(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(24,20,14,0.66)';
  ctx.fillRect(0, 54, 1280, 584);
  ctx.fillStyle = '#fffaf0';
  ctx.beginPath();
  ctx.roundRect(390, 190, 500, 300, 18);
  ctx.fill();
  ctx.fillStyle = '#3a2c1c';
  ctx.textAlign = 'center';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(`Day ${state.day} dawns`, 640, 248);
  ctx.font = '17px system-ui, sans-serif';
  const lines = state.summaryLines && state.summaryLines.length > 0
    ? state.summaryLines
    : ['The terraces slept well.'];
  lines.slice(0, 6).forEach((line, i) => ctx.fillText(line, 640, 292 + i * 30));
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillStyle = '#b07d10';
  ctx.fillText('Press Enter for the new day', 640, 452);
  ctx.restore();
}

export function drawFeastScreen(ctx, state) {
  const rating = feastRating(state.totalHarvested, state.coins);
  ctx.save();
  ctx.fillStyle = 'rgba(24,20,14,0.6)';
  ctx.fillRect(0, 54, 1280, 584);
  ctx.fillStyle = '#fffaf0';
  ctx.beginPath();
  ctx.roundRect(340, 150, 600, 380, 20);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#3a2c1c';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText('Solstice Feast', 640, 222);
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.fillStyle = '#e0a81c';
  ctx.fillText('★'.repeat(rating.stars) + '☆'.repeat(5 - rating.stars), 640, 290);
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillStyle = '#3a2c1c';
  ctx.fillText(rating.label, 640, 334);
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText(`Coins earned: ${state.coins}`, 640, 380);
  ctx.fillText(`Crops harvested: ${state.totalHarvested}`, 640, 412);
  ctx.fillText(`Final score: ${state.coins + state.totalHarvested * 6}`, 640, 444);
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillStyle = '#b07d10';
  ctx.fillText('Press Enter to garden a new year', 640, 494);
  ctx.restore();
}

export function drawPauseOverlay(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(24,20,14,0.55)';
  ctx.fillRect(0, 54, 1280, 584);
  ctx.fillStyle = '#fff6e3';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Paused', 640, 330);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('Press P to keep gardening', 640, 368);
  ctx.restore();
}
