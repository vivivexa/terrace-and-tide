// Terrace rendering for Terrace & Tide: golden-hour sky, the sea below,
// three stone terraces with twelve BIG beds, animated irrigation channels,
// the glass greenhouse dome, beehive, compost heap and the wooden dock.
// Beds fill most of the frame on purpose — they are the hero of every shot.

import { soilColorForMoisture } from './soil-and-water.js';
import { drawBedCrops } from './render-crops.js';
import { stageForProgress } from './crops.js';

export const VIEW = { width: 1280, height: 720, topHudHeight: 54, bottomHudY: 638 };

export const TERRACES = [
  { y: 168, height: 118 },
  { y: 308, height: 118 },
  { y: 448, height: 104 },
];

export const CHANNELS = [
  { y: 288, height: 16 },
  { y: 428, height: 16 },
];

export const BED_RECTS = (() => {
  const rects = [];
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      rects.push({
        index: row * 4 + col,
        row,
        col,
        x: 20 + col * 316,
        y: TERRACES[row].y + 16,
        w: 292,
        h: 86,
      });
    }
  }
  return rects;
})();

export const GREENHOUSE = { cx: 972, baseY: 184, radius: 92 };
export const HIVE_POSITION = { x: 1232, y: 352 };
export const COMPOST_POSITION = { x: 84, y: 560 };
export const RESERVOIR_POSITION = { x: 34, y: 96, w: 58, h: 64 };

export function bedRectAtPoint(x, y) {
  return BED_RECTS.find((rect) => x >= rect.x && x <= rect.x + rect.w && y >= rect.y - 30 && y <= rect.y + rect.h) || null;
}

export function drawSkyAndSea(ctx, state, palette, timeSeconds) {
  const sky = ctx.createLinearGradient(0, VIEW.topHudHeight, 0, 300);
  sky.addColorStop(0, palette.skyTop);
  sky.addColorStop(1, palette.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, VIEW.topHudHeight, VIEW.width, VIEW.height - VIEW.topHudHeight);

  // Low golden-hour sun, drifting with the day timer.
  const sunX = 180 + state.timeOfDay * 860;
  const sunY = 128 - Math.sin(state.timeOfDay * Math.PI) * 34;
  ctx.fillStyle = palette.sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.35;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Clouds; grey and heavy when the day is cloudy or raining.
  const cloudColor = state.weather === 'sunny' ? 'rgba(255,255,255,0.9)' : 'rgba(148,163,184,0.92)';
  ctx.fillStyle = cloudColor;
  for (const [cx, cy, s] of [[260, 96, 1], [560, 82, 0.8], [1080, 92, 1.1]]) {
    const drift = Math.sin(timeSeconds * 0.12 + cx) * 10;
    ctx.beginPath();
    ctx.ellipse(cx + drift, cy, 52 * s, 17 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34 * s + drift, cy + 5, 38 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant sea band behind the top terrace.
  ctx.fillStyle = palette.sea;
  ctx.fillRect(0, 146, VIEW.width, 26);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i += 1) {
    const wx = 60 + i * 140 + Math.sin(timeSeconds * 1.4 + i) * 8;
    ctx.beginPath();
    ctx.moveTo(wx, 158 + (i % 2) * 6);
    ctx.lineTo(wx + 34, 158 + (i % 2) * 6);
    ctx.stroke();
  }

  // The sea and shore below the lowest terrace.
  const seaGradient = ctx.createLinearGradient(0, 552, 0, VIEW.bottomHudY);
  seaGradient.addColorStop(0, palette.sea);
  seaGradient.addColorStop(1, palette.seaDeep);
  ctx.fillStyle = seaGradient;
  ctx.fillRect(0, 552, VIEW.width, VIEW.bottomHudY - 552);
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  for (let i = 0; i < 12; i += 1) {
    const wx = 30 + i * 108 + Math.sin(timeSeconds * 1.8 + i * 1.7) * 10;
    ctx.beginPath();
    ctx.moveTo(wx, 586 + (i % 3) * 14);
    ctx.lineTo(wx + 40, 586 + (i % 3) * 14);
    ctx.stroke();
  }
  if (state.seasonId === 'winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillRect(0, 552, VIEW.width, 7);
  }
}

export function drawTerracePlatforms(ctx, state, palette) {
  for (const terrace of TERRACES) {
    ctx.fillStyle = palette.stone;
    ctx.fillRect(0, terrace.y, VIEW.width, terrace.height);
    ctx.fillStyle = palette.grass;
    ctx.fillRect(0, terrace.y, VIEW.width, 12);
    ctx.fillStyle = palette.stoneDark;
    ctx.fillRect(0, terrace.y + terrace.height - 8, VIEW.width, 8);
    // Stone block seams.
    ctx.strokeStyle = 'rgba(90,70,50,0.28)';
    ctx.lineWidth = 2;
    for (let x = 40; x < VIEW.width; x += 92) {
      ctx.beginPath();
      ctx.moveTo(x, terrace.y + 14);
      ctx.lineTo(x, terrace.y + terrace.height - 8);
      ctx.stroke();
    }
    if (state.seasonId === 'winter') {
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.fillRect(0, terrace.y, VIEW.width, 8);
    }
    if (state.seasonId === 'spring') {
      ctx.fillStyle = '#ffb7d1';
      for (let x = 26; x < VIEW.width; x += 150) {
        ctx.beginPath();
        ctx.arc(x, terrace.y + 7, 4, 0, Math.PI * 2);
        ctx.arc(x + 14, terrace.y + 5, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (state.seasonId === 'autumn') {
      ctx.fillStyle = '#d94f30';
      for (let x = 40; x < VIEW.width; x += 170) {
        ctx.beginPath();
        ctx.ellipse(x, terrace.y + 7, 6, 3, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

export function drawIrrigationChannels(ctx, state, palette, timeSeconds) {
  for (const channel of CHANNELS) {
    ctx.fillStyle = palette.stoneDark;
    ctx.fillRect(0, channel.y - 3, VIEW.width, channel.height + 6);
    ctx.fillStyle = state.irrigation.flowing ? '#4fc3e8' : '#8fb8c9';
    ctx.fillRect(0, channel.y, VIEW.width, channel.height);
    if (state.irrigation.flowing) {
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 3;
      const phase = (state.irrigation.flowPhase * 60) % 90;
      for (let x = -90 + phase; x < VIEW.width; x += 90) {
        ctx.beginPath();
        ctx.moveTo(x, channel.y + channel.height / 2);
        ctx.lineTo(x + 34, channel.y + channel.height / 2);
        ctx.stroke();
      }
      // Drips falling to the beds below.
      ctx.fillStyle = 'rgba(150,220,255,0.95)';
      for (let i = 0; i < 14; i += 1) {
        const dx = 70 + i * 88;
        const dy = channel.y + channel.height + ((timeSeconds * 60 + i * 13) % 16);
        ctx.beginPath();
        ctx.arc(dx, dy, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  drawSluiceGate(ctx, state);
}

export function drawSluiceGate(ctx, state) {
  const x = 18;
  const y = CHANNELS[0].y - 8;
  ctx.fillStyle = '#6b4a2b';
  ctx.fillRect(x, y, 10, 34);
  ctx.strokeStyle = state.irrigation.sluiceOpen ? '#2f9e44' : '#c0392b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x + 22, y + 10, 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 22, y);
  ctx.lineTo(x + 22, y + 20);
  ctx.moveTo(x + 12, y + 10);
  ctx.lineTo(x + 32, y + 10);
  ctx.stroke();
}

export function drawReservoir(ctx, state, palette) {
  const { x, y, w, h } = RESERVOIR_POSITION;
  ctx.fillStyle = '#7a5230';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  const waterHeight = (h - 12) * state.irrigation.reservoir;
  ctx.fillStyle = '#4fc3e8';
  ctx.fillRect(x + 6, y + h - 6 - waterHeight, w - 12, waterHeight);
  ctx.strokeStyle = '#5d3d22';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y + 16);
  ctx.lineTo(x + w, y + 16);
  ctx.moveTo(x, y + h - 16);
  ctx.lineTo(x + w, y + h - 16);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,250,240,0.9)';
  ctx.beginPath();
  ctx.roundRect(x + w / 2 - 26, y - 20, 52, 15, 5);
  ctx.fill();
  ctx.fillStyle = '#3a2c1c';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WATER', x + w / 2, y - 9);
}

export function drawGreenhouse(ctx, state, palette, timeSeconds) {
  const { cx, baseY, radius } = GREENHOUSE;
  const winterGlow = state.seasonId === 'winter';
  ctx.save();
  if (winterGlow) {
    ctx.globalAlpha = 0.5 + Math.sin(timeSeconds * 2) * 0.08;
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.arc(cx, baseY - radius / 2, radius + 18, Math.PI, 0);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = winterGlow ? 'rgba(255,205,120,0.55)' : 'rgba(200,240,255,0.4)';
  ctx.beginPath();
  ctx.arc(cx, baseY, radius, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  // Plants silhouetted inside the glass.
  ctx.fillStyle = winterGlow ? '#2f7d4f' : palette.foliage;
  for (const offset of [-48, -16, 18, 50]) {
    ctx.beginPath();
    ctx.arc(cx + offset, baseY - 26, 15, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ff5d8f';
  ctx.beginPath();
  ctx.arc(cx - 16, baseY - 44, 6, 0, Math.PI * 2);
  ctx.arc(cx + 20, baseY - 48, 6, 0, Math.PI * 2);
  ctx.fill();
  // Glass ribs: concentric arcs plus uprights, like a real glass dome.
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 3;
  for (const fraction of [0.45, 0.72, 1]) {
    ctx.beginPath();
    ctx.arc(cx, baseY, radius * fraction, Math.PI, 0);
    ctx.stroke();
  }
  for (const fraction of [-0.62, -0.3, 0, 0.3, 0.62]) {
    const offset = fraction * radius;
    const topY = baseY - Math.sqrt(radius * radius - offset * offset);
    ctx.beginPath();
    ctx.moveTo(cx + offset, baseY);
    ctx.lineTo(cx + offset, topY);
    ctx.stroke();
  }
  ctx.fillStyle = palette.stoneDark;
  ctx.fillRect(cx - radius - 4, baseY - 4, radius * 2 + 8, 8);
  ctx.restore();
}

export function drawBeehive(ctx, state) {
  const { x, y } = HIVE_POSITION;
  ctx.save();
  ctx.translate(x, y);
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#f2b544' : '#e09f2e';
    ctx.beginPath();
    ctx.roundRect(-16 + i * 2, -i * 12, 32 - i * 4, 12, 4);
    ctx.fill();
  }
  ctx.fillStyle = '#5d3d22';
  ctx.beginPath();
  ctx.arc(0, 4, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6e3';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIVE', 0, 24);
  ctx.restore();
}

export function drawCompostHeap(ctx, state, timeSeconds) {
  const { x, y } = COMPOST_POSITION;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.moveTo(-44, 16);
  ctx.quadraticCurveTo(0, -30, 44, 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6e4a2a';
  ctx.beginPath();
  ctx.arc(-14, 2, 9, 0, Math.PI * 2);
  ctx.arc(12, -4, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7fb069';
  ctx.beginPath();
  ctx.arc(-4, -14, 5, 0, Math.PI * 2);
  ctx.arc(18, 4, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 2; i += 1) {
    const sway = Math.sin(timeSeconds * 2 + i * 2) * 3;
    ctx.beginPath();
    ctx.moveTo(-8 + i * 16, -22);
    ctx.quadraticCurveTo(-8 + i * 16 + sway, -32, -8 + i * 16, -40);
    ctx.stroke();
  }
  // Sign pill on the front of the heap, clear of the dock below.
  ctx.fillStyle = 'rgba(58,44,28,0.92)';
  ctx.beginPath();
  ctx.roundRect(-37, 10, 74, 16, 7);
  ctx.fill();
  ctx.fillStyle = '#fff6e3';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('COMPOST', 0, 22);
  ctx.restore();
}

export function drawDock(ctx, palette) {
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(20, 592, 430, 12);
  ctx.fillStyle = '#6b4a2b';
  for (let x = 36; x < 440; x += 44) ctx.fillRect(x, 604, 10, 26);
  ctx.strokeStyle = 'rgba(60,40,20,0.4)';
  ctx.lineWidth = 2;
  for (let x = 52; x < 450; x += 44) {
    ctx.beginPath();
    ctx.moveTo(x, 592);
    ctx.lineTo(x, 604);
    ctx.stroke();
  }
}

export function drawBeds(ctx, state, palette, timeSeconds) {
  for (const rect of BED_RECTS) {
    const bed = state.beds[rect.index];
    drawSingleBed(ctx, bed, rect, palette, timeSeconds, state);
  }
}

export function drawSingleBed(ctx, bed, rect, palette, timeSeconds, state) {
  // Wooden bed frame.
  ctx.fillStyle = '#7a5230';
  ctx.beginPath();
  ctx.roundRect(rect.x - 4, rect.y - 4, rect.w + 8, rect.h + 10, 10);
  ctx.fill();
  // Soil coloured by moisture: pale when dry, dark when wet.
  ctx.fillStyle = soilColorForMoisture(bed.moisture, palette);
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fill();
  // Soil furrows.
  ctx.strokeStyle = 'rgba(60,40,20,0.35)';
  ctx.lineWidth = 3;
  for (const fraction of [0.3, 0.55, 0.8]) {
    ctx.beginPath();
    ctx.moveTo(rect.x + 12, rect.y + rect.h * fraction);
    ctx.lineTo(rect.x + rect.w - 12, rect.y + rect.h * fraction);
    ctx.stroke();
  }
  if (bed.compost) {
    ctx.fillStyle = 'rgba(46,32,18,0.8)';
    for (let i = 0; i < 10; i += 1) {
      const px = rect.x + 18 + ((i * 53 + bed.sparkleSeed) % (rect.w - 36));
      const py = rect.y + 12 + ((i * 29) % (rect.h - 24));
      ctx.beginPath();
      ctx.arc(px, py, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (state.seasonId === 'winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(rect.x, rect.y, rect.w, 7);
  }

  drawBedCrops(ctx, bed, rect, palette, timeSeconds);

  // Moisture droplet gauge on the bed corner.
  const gaugeX = rect.x + rect.w - 20;
  const gaugeY = rect.y + 8;
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.roundRect(gaugeX - 3, gaugeY - 3, 14, 30, 5);
  ctx.fill();
  ctx.fillStyle = '#4fc3e8';
  const fillHeight = 24 * bed.moisture;
  ctx.fillRect(gaugeX, gaugeY + 24 - fillHeight, 8, fillHeight);

  // Stage label chip so growth stages read at a glance. It sits on the
  // stone strip ABOVE the bed frame, where bees at flower height, the
  // boat order bubble and the gardener can never cover it.
  if (bed.cropId) {
    const stage = stageForProgress(bed.progress);
    const label = stage === 'ripe' ? 'RIPE!' : stage.toUpperCase();
    ctx.font = 'bold 11px system-ui, sans-serif';
    const width = ctx.measureText(label).width + 12;
    ctx.fillStyle = stage === 'ripe' ? '#ffd23c' : 'rgba(255,252,244,0.94)';
    ctx.beginPath();
    ctx.roundRect(rect.x + 6, rect.y - 16, width, 15, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,70,50,0.55)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#3a2c1c';
    ctx.textAlign = 'left';
    ctx.fillText(label, rect.x + 12, rect.y - 4);
  }

  // Highlight ring when this bed is the gardener's current target.
  if (state.hoverBedIndex === rect.index || state.targetBedIndex === rect.index) {
    ctx.strokeStyle = '#fff3a0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(rect.x - 7, rect.y - 21, rect.w + 14, rect.h + 30, 12);
    ctx.stroke();
  }
}

export function drawRain(ctx, state, timeSeconds) {
  if (state.weather !== 'rain') return;
  ctx.strokeStyle = 'rgba(150,210,255,0.75)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 70; i += 1) {
    const x = (i * 97 + timeSeconds * 320) % VIEW.width;
    const y = VIEW.topHudHeight + ((i * 61 + timeSeconds * 520) % 540);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 5, y + 16);
    ctx.stroke();
  }
}

export function drawGoldenHourTint(ctx, state) {
  ctx.save();
  ctx.globalAlpha = 0.1 + state.timeOfDay * 0.08;
  ctx.fillStyle = '#ff9d4d';
  ctx.fillRect(0, VIEW.topHudHeight, VIEW.width, VIEW.bottomHudY - VIEW.topHudHeight);
  ctx.restore();
}
