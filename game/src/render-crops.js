// Crop rendering for Terrace & Tide. Every crop must be recognisable at
// every stage and stages must contrast hard inside one frame: a tiny
// sprout next to a leafy bush next to a GIANT sparkling ripe fruit.
// Each bed grows three plants; a ripe bed shows one huge hero fruit.

import { cropById, stageForProgress } from './crops.js';

function drawLeaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(size / 2, 0, size / 2, size / 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLeafyBush(ctx, x, y, scale, crop, palette) {
  const leaf = crop.leafColor;
  drawLeaf(ctx, x, y - 6 * scale, 30 * scale, -0.7, leaf);
  drawLeaf(ctx, x, y - 6 * scale, 30 * scale, 0.7, leaf);
  drawLeaf(ctx, x, y - 14 * scale, 34 * scale, -0.25, leaf);
  drawLeaf(ctx, x, y - 14 * scale, 34 * scale, 0.25, leaf);
  drawLeaf(ctx, x, y - 22 * scale, 28 * scale, 0, leaf);
  ctx.fillStyle = palette.foliage;
  ctx.beginPath();
  ctx.arc(x, y - 12 * scale, 9 * scale, 0, Math.PI * 2);
  ctx.fill();
}

function drawFlower(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i += 1) {
    const angle = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, radius * 0.72, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffd23c';
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.55, 0, Math.PI * 2);
  ctx.fill();
}

function drawSparkle(ctx, x, y, size, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#fff7ae';
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x + size * 0.18, y - size * 0.18, x + size, y);
  ctx.quadraticCurveTo(x + size * 0.18, y + size * 0.18, x, y + size);
  ctx.quadraticCurveTo(x - size * 0.18, y + size * 0.18, x - size, y);
  ctx.quadraticCurveTo(x - size * 0.18, y - size * 0.18, x, y - size);
  ctx.fill();
  ctx.restore();
}

function drawSunmelonFruit(ctx, x, y, radius) {
  ctx.fillStyle = '#ffd23c';
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e0a81c';
  ctx.lineWidth = 3;
  for (const offset of [-0.55, 0, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x + offset * radius, y, radius * 0.3, radius * 0.92, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#3f9e4d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y - radius);
  ctx.quadraticCurveTo(x + 8, y - radius - 10, x + 16, y - radius - 6);
  ctx.stroke();
}

function drawTidebeanPods(ctx, x, y, scale, crop) {
  drawLeafyBush(ctx, x, y, scale, crop, { foliage: crop.leafColor });
  ctx.fillStyle = crop.fruitColor;
  for (const offset of [-16, 0, 16]) {
    ctx.save();
    ctx.translate(x + offset * scale, y - 26 * scale);
    ctx.rotate(offset * 0.012);
    ctx.beginPath();
    ctx.roundRect(-5 * scale, 0, 10 * scale, 30 * scale, 5 * scale);
    ctx.fill();
    ctx.restore();
  }
}

function drawEmberpeppers(ctx, x, y, scale, crop) {
  drawLeafyBush(ctx, x, y, scale, crop, { foliage: crop.leafColor });
  for (const offset of [-18, 2, 20]) {
    ctx.fillStyle = offset === 2 ? '#ff8c42' : crop.fruitColor;
    ctx.beginPath();
    ctx.moveTo(x + offset * scale - 7 * scale, y - 30 * scale);
    ctx.lineTo(x + offset * scale + 7 * scale, y - 30 * scale);
    ctx.lineTo(x + offset * scale, y - 6 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2f9e44';
    ctx.fillRect(x + offset * scale - 4 * scale, y - 35 * scale, 8 * scale, 5 * scale);
  }
}

function drawFrostplums(ctx, x, y, scale, crop) {
  drawLeafyBush(ctx, x, y, scale, crop, { foliage: crop.leafColor });
  for (const [ox, oy] of [[-16, -30], [4, -38], [18, -24]]) {
    ctx.fillStyle = crop.fruitColor;
    ctx.beginPath();
    ctx.arc(x + ox * scale, y + oy * scale, 10 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(x + ox * scale - 3 * scale, y + oy * scale - 3 * scale, 3.4 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHoneywheatStalks(ctx, x, y, scale, crop) {
  ctx.strokeStyle = '#c98f2e';
  ctx.lineWidth = 3;
  for (const offset of [-16, -6, 4, 14]) {
    ctx.beginPath();
    ctx.moveTo(x + offset * scale, y);
    ctx.quadraticCurveTo(x + offset * scale + 3, y - 26 * scale, x + offset * scale, y - 46 * scale);
    ctx.stroke();
    ctx.fillStyle = crop.fruitColor;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.ellipse(x + offset * scale - 4 * scale, y - (30 + i * 5) * scale, 4.4 * scale, 6.5 * scale, -0.5, 0, Math.PI * 2);
      ctx.ellipse(x + offset * scale + 4 * scale, y - (30 + i * 5) * scale, 4.4 * scale, 6.5 * scale, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawStarberries(ctx, x, y, scale, crop) {
  drawLeafyBush(ctx, x, y, scale, crop, { foliage: crop.leafColor });
  for (const [ox, oy] of [[-18, -26], [0, -36], [18, -24]]) {
    ctx.fillStyle = crop.fruitColor;
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const radius = (i % 2 === 0 ? 11 : 5.5) * scale;
      const px = x + ox * scale + Math.cos(angle) * radius;
      const py = y + oy * scale + Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff0f6';
    ctx.beginPath();
    ctx.arc(x + ox * scale, y + oy * scale, 2.6 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRipeFruit(ctx, crop, x, y, scale) {
  if (crop.id === 'sunmelon') drawSunmelonFruit(ctx, x, y - 26 * scale, 26 * scale);
  else if (crop.id === 'tidebean') drawTidebeanPods(ctx, x, y, scale * 1.15, crop);
  else if (crop.id === 'emberpepper') drawEmberpeppers(ctx, x, y, scale * 1.2, crop);
  else if (crop.id === 'frostplum') drawFrostplums(ctx, x, y, scale * 1.25, crop);
  else if (crop.id === 'honeywheat') drawHoneywheatStalks(ctx, x, y, scale * 1.2, crop);
  else drawStarberries(ctx, x, y, scale * 1.3, crop);
}

export function drawCropPlant(ctx, crop, stage, x, y, scale, palette, timeSeconds, sparkleSeed) {
  if (stage === 'seed') {
    ctx.fillStyle = 'rgba(90,60,30,0.5)';
    ctx.beginPath();
    ctx.ellipse(x, y, 12 * scale, 4 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.fruitColor;
    ctx.beginPath();
    ctx.arc(x - 4 * scale, y - 2 * scale, 3 * scale, 0, Math.PI * 2);
    ctx.arc(x + 4 * scale, y - 2 * scale, 3 * scale, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (stage === 'sprout') {
    ctx.strokeStyle = crop.leafColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - 12 * scale);
    ctx.stroke();
    drawLeaf(ctx, x, y - 12 * scale, 14 * scale, -0.8, crop.leafColor);
    drawLeaf(ctx, x, y - 12 * scale, 14 * scale, 0.8, crop.leafColor);
    return;
  }
  if (stage === 'leafy') {
    drawLeafyBush(ctx, x, y, scale, crop, palette);
    return;
  }
  if (stage === 'flowering') {
    drawLeafyBush(ctx, x, y, scale * 1.1, crop, palette);
    drawFlower(ctx, x - 14 * scale, y - 30 * scale, 6 * scale, crop.flowerColor);
    drawFlower(ctx, x + 12 * scale, y - 38 * scale, 7 * scale, crop.flowerColor);
    drawFlower(ctx, x + 2 * scale, y - 22 * scale, 5 * scale, crop.flowerColor);
    return;
  }
  // Ripe: the giant hero fruit with a glow ring and animated sparkles.
  const pulse = 1 + Math.sin(timeSeconds * 3 + sparkleSeed) * 0.04;
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#fff3a0';
  ctx.beginPath();
  ctx.ellipse(x, y - 24 * scale, 44 * scale * pulse, 36 * scale * pulse, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  drawRipeFruit(ctx, crop, x, y, scale * 1.35);
  for (let i = 0; i < 5; i += 1) {
    const angle = sparkleSeed + i * 1.26 + timeSeconds * 0.7;
    const sx = x + Math.cos(angle) * 38 * scale;
    const sy = y - 30 * scale + Math.sin(angle) * 22 * scale;
    const alpha = 0.55 + Math.sin(timeSeconds * 5 + i * 2 + sparkleSeed) * 0.4;
    drawSparkle(ctx, sx, sy, 7 * scale, Math.max(0.15, alpha));
  }
}

export function drawBedCrops(ctx, bed, rect, palette, timeSeconds) {
  const crop = cropById(bed.cropId);
  if (!crop) return;
  const stage = stageForProgress(bed.progress);
  const baseY = rect.y + rect.h - 14;
  const pop = bed.plantAnim > 0 ? 1 + Math.sin((1 - bed.plantAnim) * Math.PI) * 0.25 : 1;
  if (stage === 'ripe') {
    drawCropPlant(ctx, crop, stage, rect.x + rect.w / 2, baseY, 1.5 * pop, palette, timeSeconds, bed.sparkleSeed);
    drawCropPlant(ctx, crop, 'flowering', rect.x + rect.w * 0.16, baseY, 0.8, palette, timeSeconds, bed.sparkleSeed + 3);
    drawCropPlant(ctx, crop, 'flowering', rect.x + rect.w * 0.84, baseY, 0.8, palette, timeSeconds, bed.sparkleSeed + 5);
    return;
  }
  const scale = stage === 'seed' ? 1 : stage === 'sprout' ? 1.1 : 1.25;
  for (const fraction of [0.22, 0.5, 0.78]) {
    drawCropPlant(ctx, crop, stage, rect.x + rect.w * fraction, baseY, scale * pop, palette, timeSeconds, bed.sparkleSeed);
  }
}

export function drawCropIcon(ctx, crop, x, y, size) {
  if (!crop) return;
  ctx.save();
  ctx.translate(x, y);
  if (crop.id === 'sunmelon') drawSunmelonFruit(ctx, 0, 0, size);
  else if (crop.id === 'starberry') drawStarberries(ctx, 0, size, size / 14, crop);
  else if (crop.id === 'frostplum') {
    ctx.fillStyle = crop.fruitColor;
    ctx.beginPath();
    ctx.arc(0, 0, size, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    ctx.arc(-size * 0.3, -size * 0.3, size * 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'honeywheat') drawHoneywheatStalks(ctx, 0, size, size / 16, crop);
  else if (crop.id === 'emberpepper') {
    ctx.fillStyle = crop.fruitColor;
    ctx.beginPath();
    ctx.moveTo(-size * 0.7, -size * 0.5);
    ctx.lineTo(size * 0.7, -size * 0.5);
    ctx.lineTo(0, size);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2f9e44';
    ctx.fillRect(-size * 0.35, -size * 0.85, size * 0.7, size * 0.35);
  } else {
    ctx.fillStyle = crop.fruitColor;
    ctx.beginPath();
    ctx.roundRect(-size * 0.4, -size, size * 0.8, size * 2, size * 0.4);
    ctx.fill();
  }
  ctx.restore();
}
