// Bees and butterflies for Terrace & Tide. Bees drift between flowering
// beds and pollinate them for a bigger harvest; butterflies are pure
// cliffside decoration. Positions are seeded so screenshots are stable.

export function createPollinators(random, hiveCount) {
  const bees = [];
  const beeCount = 4 + hiveCount * 3;
  for (let i = 0; i < beeCount; i += 1) {
    bees.push({
      x: random.range(150, 1150),
      y: random.range(200, 520),
      phase: random.range(0, Math.PI * 2),
      speed: random.range(0.5, 1.1),
      targetBed: -1,
    });
  }
  const butterflies = [];
  for (let i = 0; i < 3; i += 1) {
    butterflies.push({
      x: random.range(200, 1100),
      y: random.range(160, 420),
      phase: random.range(0, Math.PI * 2),
      hue: ['#ff8fab', '#ffd166', '#8ecae6'][i],
    });
  }
  return { bees, butterflies };
}

export function updatePollinators(state, bedRects, dtSeconds, timeSeconds) {
  const flowering = state.beds
    .filter((bed) => bed.cropId && bed.progress >= 0.62 && bed.progress < 1)
    .map((bed) => bed.index);
  for (const bee of state.pollinators.bees) {
    bee.phase += dtSeconds * bee.speed * 2;
    if (flowering.length > 0) {
      if (bee.targetBed < 0 || !flowering.includes(bee.targetBed)) {
        bee.targetBed = flowering[Math.floor((bee.phase * 7) % flowering.length)];
      }
      const rect = bedRects[bee.targetBed];
      const tx = rect.x + rect.w / 2 + Math.sin(bee.phase * 1.7) * 60;
      const ty = rect.y + 24 + Math.cos(bee.phase * 2.3) * 14;
      bee.x += (tx - bee.x) * Math.min(1, dtSeconds * 2.2);
      bee.y += (ty - bee.y) * Math.min(1, dtSeconds * 2.2);
      const bed = state.beds[bee.targetBed];
      if (Math.abs(bee.x - tx) < 18 && Math.abs(bee.y - ty) < 12) {
        bed.pollinated = true;
      }
    } else {
      bee.x += Math.sin(timeSeconds * 0.6 + bee.phase) * dtSeconds * 22;
      bee.y += Math.cos(timeSeconds * 0.8 + bee.phase) * dtSeconds * 14;
    }
    bee.x = Math.max(30, Math.min(1250, bee.x));
    bee.y = Math.max(120, Math.min(560, bee.y));
  }
  for (const butterfly of state.pollinators.butterflies) {
    butterfly.phase += dtSeconds * 1.4;
    butterfly.x += Math.sin(butterfly.phase) * dtSeconds * 26;
    butterfly.y += Math.cos(butterfly.phase * 1.6) * dtSeconds * 12;
    butterfly.x = Math.max(40, Math.min(1240, butterfly.x));
    butterfly.y = Math.max(120, Math.min(500, butterfly.y));
  }
}

export function drawBee(ctx, bee, timeSeconds) {
  const bob = Math.sin(timeSeconds * 9 + bee.phase) * 2;
  ctx.save();
  ctx.translate(bee.x, bee.y + bob);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.ellipse(-3, -6, 6, 3, -0.6, 0, Math.PI * 2);
  ctx.ellipse(4, -6, 6, 3, 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffcf3f';
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#33302a';
  ctx.fillRect(-4, -5, 3, 10);
  ctx.fillRect(1, -5, 3, 10);
  ctx.restore();
}

export function drawButterfly(ctx, butterfly, timeSeconds) {
  const flap = Math.abs(Math.sin(timeSeconds * 10 + butterfly.phase)) * 0.7 + 0.3;
  ctx.save();
  ctx.translate(butterfly.x, butterfly.y);
  ctx.fillStyle = butterfly.hue;
  ctx.beginPath();
  ctx.ellipse(-6 * flap, -2, 7 * flap, 5, -0.5, 0, Math.PI * 2);
  ctx.ellipse(6 * flap, -2, 7 * flap, 5, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#33302a';
  ctx.fillRect(-1, -5, 2, 10);
  ctx.restore();
}

export function drawPollinators(ctx, state, timeSeconds) {
  for (const butterfly of state.pollinators.butterflies) drawButterfly(ctx, butterfly, timeSeconds);
  for (const bee of state.pollinators.bees) drawBee(ctx, bee, timeSeconds);
}
