// Top HUD for Terrace & Tide: four BIG season chips with seven day dots
// each, readable even in a 320px thumbnail, plus day, coins and weather.
// Slim by design — the beds below are the hero, never a side panel.

import { SEASONS, DAYS_PER_SEASON, weatherLabel } from './seasons.js';

export const SEASON_CHIP_RECTS = SEASONS.map((season, i) => ({
  seasonId: season.id,
  x: 300 + i * 168,
  y: 7,
  w: 156,
  h: 40,
}));

export function drawWeatherIcon(ctx, weather, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (weather === 'sunny') {
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * 11, Math.sin(angle) * 11);
      ctx.lineTo(Math.cos(angle) * 16, Math.sin(angle) * 16);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffd23c';
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = weather === 'rain' ? '#7d8ca3' : '#cfd8e3';
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(-10, 3, 10, 7, 0, 0, Math.PI * 2);
    ctx.ellipse(10, 3, 10, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    if (weather === 'rain') {
      ctx.strokeStyle = '#4fc3e8';
      ctx.lineWidth = 2.4;
      for (const offset of [-9, 0, 9]) {
        ctx.beginPath();
        ctx.moveTo(offset, 10);
        ctx.lineTo(offset - 3, 18);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

export function drawSeasonCalendar(ctx, state) {
  ctx.fillStyle = 'rgba(38,32,24,0.92)';
  ctx.fillRect(0, 0, 1280, 54);

  // Game name, small but proud, at the far left.
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('TERRACE & TIDE', 16, 24);
  ctx.fillStyle = '#cfd8c3';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(`Day ${state.day} of 28`, 16, 42);

  // The four season chips with day dots.
  SEASON_CHIP_RECTS.forEach((rect, seasonIndex) => {
    const season = SEASONS[seasonIndex];
    const isActive = state.seasonId === season.id;
    ctx.save();
    if (isActive) {
      ctx.shadowColor = season.chipColor;
      ctx.shadowBlur = 14;
    }
    ctx.fillStyle = isActive ? season.chipColor : 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 10);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = isActive ? '#33270f' : '#e8e4d8';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(season.name.toUpperCase(), rect.x + 12, rect.y + 20);
    for (let dot = 0; dot < DAYS_PER_SEASON; dot += 1) {
      const dotX = rect.x + 14 + dot * 19;
      const dotY = rect.y + 32;
      const dayNumber = seasonIndex * DAYS_PER_SEASON + dot + 1;
      ctx.fillStyle = dayNumber < state.day
        ? (isActive ? '#33270f' : '#9fb08a')
        : dayNumber === state.day
          ? '#ffffff'
          : 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.arc(dotX, dotY, dayNumber === state.day ? 5.4 : 4.2, 0, Math.PI * 2);
      ctx.fill();
      if (dayNumber === state.day) {
        ctx.strokeStyle = '#33270f';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    }
  });

  // Coins and weather at the far right.
  ctx.fillStyle = '#ffd23c';
  ctx.beginPath();
  ctx.arc(1006, 27, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6108';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('c', 1006, 32);
  ctx.fillStyle = '#fff6e3';
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(String(state.coins), 1026, 35);

  drawWeatherIcon(ctx, state.weather, 1120, 24);
  ctx.fillStyle = '#e8e4d8';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText(weatherLabel(state.weather), 1144, 30);

  // Day progress ribbon under the chips.
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(300, 50, 672, 3);
  ctx.fillStyle = '#ffd23c';
  ctx.fillRect(300, 50, 672 * state.timeOfDay, 3);
}
