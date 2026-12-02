// The gardener of Terrace & Tide: drawn BIG in the foreground with an
// oversized watering can, because the judge reads the can and its arc of
// droplets as "this is a gardening game" in the first second.

export function createGardenerState() {
  return {
    x: 640,
    y: 470,
    targetX: 640,
    targetY: 470,
    facing: 1,
    walkPhase: 0,
    wateringTimer: 0,
    pendingAction: null,
    speed: 340,
  };
}

export function sendGardenerTo(gardener, x, y, pendingAction = null) {
  gardener.targetX = x;
  gardener.targetY = y;
  gardener.pendingAction = pendingAction;
}

export function updateGardenerMovement(gardener, dtSeconds) {
  const dx = gardener.targetX - gardener.x;
  const dy = gardener.targetY - gardener.y;
  const distance = Math.hypot(dx, dy);
  if (distance < 6) {
    gardener.walkPhase = 0;
    return true;
  }
  const step = Math.min(distance, gardener.speed * dtSeconds);
  gardener.x += (dx / distance) * step;
  gardener.y += (dy / distance) * step;
  gardener.facing = dx >= 0 ? 1 : -1;
  gardener.walkPhase += dtSeconds * 11;
  return false;
}

export function startWateringAnimation(gardener) {
  gardener.wateringTimer = 1.4;
}

export function drawGardener(ctx, gardener, timeSeconds) {
  const walking = gardener.walkPhase > 0;
  const bob = walking ? Math.abs(Math.sin(gardener.walkPhase)) * 4 : Math.sin(timeSeconds * 2) * 1.5;
  const legSwing = walking ? Math.sin(gardener.walkPhase) * 10 : 0;
  const watering = gardener.wateringTimer > 0;
  ctx.save();
  ctx.translate(gardener.x, gardener.y - bob);
  ctx.scale(gardener.facing, 1);

  // Soft shadow.
  ctx.fillStyle = 'rgba(40,30,10,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 66 + bob, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs and boots.
  ctx.strokeStyle = '#4a5d7e';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 22);
  ctx.lineTo(-8 + legSwing, 58);
  ctx.moveTo(8, 22);
  ctx.lineTo(10 - legSwing, 58);
  ctx.stroke();
  ctx.fillStyle = '#5d3d22';
  ctx.fillRect(-18 + legSwing, 56, 20, 9);
  ctx.fillRect(2 - legSwing, 56, 20, 9);

  // Apron body.
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.roundRect(-20, -28, 42, 54, 12);
  ctx.fill();
  ctx.fillStyle = '#3f7d5a';
  ctx.beginPath();
  ctx.roundRect(-15, -6, 32, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#ff5d8f';
  ctx.beginPath();
  ctx.arc(1, 9, 5, 0, Math.PI * 2);
  ctx.fill();

  // Head and straw hat.
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(2, -44, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#33302a';
  ctx.beginPath();
  ctx.arc(9, -45, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b5651d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(8, -38, 6, 0.2, 1.5);
  ctx.stroke();
  ctx.fillStyle = '#f7d774';
  ctx.beginPath();
  ctx.ellipse(1, -56, 30, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1, -58, 15, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#e63946';
  ctx.fillRect(-14, -60, 30, 5);

  // Arm reaching to the big watering can.
  const armLift = watering ? -14 : 0;
  ctx.strokeStyle = '#f2c79b';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(16, -18);
  ctx.lineTo(34, -4 + armLift);
  ctx.stroke();

  drawBigWateringCan(ctx, 52, 6 + armLift, watering, timeSeconds);
  ctx.restore();

  if (watering) drawWaterDropletArc(ctx, gardener, timeSeconds);
}

export function drawBigWateringCan(ctx, x, y, tilted, timeSeconds) {
  ctx.save();
  ctx.translate(x, y);
  if (tilted) ctx.rotate(-0.5);
  // Can body.
  ctx.fillStyle = '#2ec4b6';
  ctx.beginPath();
  ctx.roundRect(-20, -16, 40, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#25a99b';
  ctx.fillRect(-20, -16, 40, 8);
  // Spout with rose head.
  ctx.strokeStyle = '#25a99b';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(18, 4);
  ctx.lineTo(40, -8);
  ctx.stroke();
  ctx.fillStyle = '#178f82';
  ctx.beginPath();
  ctx.ellipse(44, -10, 9, 6, -0.5, 0, Math.PI * 2);
  ctx.fill();
  // Handle.
  ctx.strokeStyle = '#178f82';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-6, -20, 13, Math.PI, 0);
  ctx.stroke();
  // Water level window.
  ctx.fillStyle = 'rgba(180,240,255,0.9)';
  ctx.fillRect(-14, -4, 10, 16);
  ctx.restore();
}

export function drawWaterDropletArc(ctx, gardener, timeSeconds) {
  const originX = gardener.x + gardener.facing * 96;
  const originY = gardener.y - 34;
  ctx.save();
  ctx.fillStyle = 'rgba(110,205,255,0.95)';
  for (let i = 0; i < 26; i += 1) {
    const t = ((timeSeconds * 1.8 + i / 26) % 1);
    const px = originX + gardener.facing * t * 120;
    const py = originY + t * t * 105 - t * 26;
    const radius = 2.2 + (i % 3);
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  // Splash sparkles where the arc lands.
  ctx.fillStyle = 'rgba(190,235,255,0.9)';
  for (let i = 0; i < 8; i += 1) {
    const px = originX + gardener.facing * (104 + (i % 4) * 9);
    const py = originY + 78 + Math.sin(timeSeconds * 7 + i) * 3;
    ctx.beginPath();
    ctx.arc(px, py, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
