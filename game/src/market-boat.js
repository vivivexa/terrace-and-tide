// The market boat at the dock below the terraces. It posts an order
// ("bring 3 Sunmelon, +40 coins") and buys everything in the harvest
// basket. Selling here is how crops become coins for the feast score.

import { CROPS, cropById, sellPriceForCrop } from './crops.js';

export const BOAT_RECT = { x: 880, y: 548, w: 340, h: 84 };

export function createMarketOrder(random, seasonId) {
  const favorites = CROPS.filter((crop) => crop.favoriteSeason === seasonId);
  const crop = favorites.length > 0 && random.chance(0.6)
    ? random.pick(favorites)
    : random.pick(CROPS);
  const quantity = random.int(2, 4);
  return {
    cropId: crop.id,
    quantity,
    bonus: quantity * 12 + random.int(5, 20),
  };
}

export function basketTotalCount(basket) {
  return Object.values(basket).reduce((sum, count) => sum + count, 0);
}

export function basketValue(basket, seasonId) {
  let total = 0;
  for (const [cropId, count] of Object.entries(basket)) {
    const crop = cropById(cropId);
    if (crop) total += sellPriceForCrop(crop, seasonId) * count;
  }
  return total;
}

// Sells the whole basket. Returns { coinsEarned, orderBonus, soldCount }.
export function sellBasketAtBoat(state) {
  const soldCount = basketTotalCount(state.basket);
  if (soldCount === 0) return { coinsEarned: 0, orderBonus: 0, soldCount: 0 };
  let coinsEarned = basketValue(state.basket, state.seasonId);
  let orderBonus = 0;
  const order = state.marketOrder;
  if (order && (state.basket[order.cropId] || 0) >= order.quantity) {
    orderBonus = order.bonus;
    coinsEarned += orderBonus;
    state.marketOrder = createMarketOrder(state.random, state.seasonId);
  }
  state.coins += coinsEarned;
  state.basket = {};
  return { coinsEarned, orderBonus, soldCount };
}

export function drawMarketBoat(ctx, state, palette, timeSeconds) {
  const { x, y, w } = BOAT_RECT;
  const bob = Math.sin(timeSeconds * 1.6) * 3;
  ctx.save();
  ctx.translate(0, bob);
  // Mast and sail.
  ctx.strokeStyle = '#6b4a2b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 170, y + 78);
  ctx.lineTo(x + 170, y - 52);
  ctx.stroke();
  ctx.fillStyle = '#fff6e3';
  ctx.beginPath();
  ctx.moveTo(x + 176, y - 50);
  ctx.lineTo(x + 238, y + 30);
  ctx.lineTo(x + 176, y + 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = palette.accent;
  ctx.beginPath();
  ctx.moveTo(x + 164, y - 50);
  ctx.lineTo(x + 118, y + 28);
  ctx.lineTo(x + 164, y + 28);
  ctx.closePath();
  ctx.fill();
  // Hull.
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 42);
  ctx.lineTo(x + w - 10, y + 42);
  ctx.lineTo(x + w - 46, y + 80);
  ctx.lineTo(x + 46, y + 80);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a06a3a';
  ctx.fillRect(x + 10, y + 42, w - 20, 9);
  // Crates of produce on deck.
  const crateColors = ['#ffd23c', '#ff5d8f', '#2ec4b6'];
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(x + 40 + i * 52, y + 22, 44, 22);
    ctx.fillStyle = crateColors[i];
    ctx.beginPath();
    ctx.arc(x + 52 + i * 52, y + 20, 8, 0, Math.PI * 2);
    ctx.arc(x + 68 + i * 52, y + 20, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Lantern.
  ctx.fillStyle = '#ffcf5c';
  ctx.beginPath();
  ctx.arc(x + 292, y + 18, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawOrderBubble(ctx, state, timeSeconds);
}

export function drawOrderBubble(ctx, state, timeSeconds) {
  const order = state.marketOrder;
  if (!order) return;
  const crop = cropById(order.cropId);
  const bubbleX = 1012;
  const bubbleY = 468 + Math.sin(timeSeconds * 2) * 2;
  ctx.save();
  ctx.fillStyle = 'rgba(255,252,244,0.96)';
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bubbleX, bubbleY, 224, 58, 14);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bubbleX + 96, bubbleY + 58);
  ctx.lineTo(bubbleX + 112, bubbleY + 74);
  ctx.lineTo(bubbleX + 126, bubbleY + 58);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,252,244,0.96)';
  ctx.fill();
  ctx.fillStyle = crop ? crop.fruitColor : '#ffd23c';
  ctx.beginPath();
  ctx.arc(bubbleX + 26, bubbleY + 29, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.stroke();
  ctx.fillStyle = '#3a2c1c';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${order.quantity}x ${crop ? crop.name : ''}`, bubbleX + 48, bubbleY + 27);
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = '#b07d10';
  ctx.fillText(`order bonus +${order.bonus}c`, bubbleX + 48, bubbleY + 48);
  ctx.restore();
}
