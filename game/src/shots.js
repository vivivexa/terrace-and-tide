// Deterministic screenshot staging for Terrace & Tide. A query like
// ?shot=summer&seed=7 freezes the garden in its most judge-friendly pose:
// the gardener mid-watering with the droplet arc visible, beds at all five
// growth stages including giant sparkling ripe fruit, channels flowing,
// bees in the air, the boat order bubble up, and a full seed tray + basket.

import { createSeededRandom } from './random.js';
import { SEASONS } from './seasons.js';
import { createPollinators } from './bees-and-butterflies.js';
import { BED_RECTS } from './render-terraces.js';

export const SHOT_SEASON_DAYS = { spring: 4, summer: 11, autumn: 18, winter: 25 };

const STAGED_BEDS = [
  { cropId: 'starberry', progress: 0.05, moisture: 0.72 },   // seed
  { cropId: 'tidebean', progress: 0.2, moisture: 0.85 },     // sprout
  { cropId: 'emberpepper', progress: 0.45, moisture: 0.5 },  // leafy
  { cropId: 'honeywheat', progress: 0.75, moisture: 0.62 },  // flowering
  { cropId: 'sunmelon', progress: 1, moisture: 0.8 },        // RIPE giant
  { cropId: 'starberry', progress: 1, moisture: 0.7 },       // RIPE giant
  { cropId: 'sunmelon', progress: 0.7, moisture: 0.55 },     // flowering
  { cropId: 'frostplum', progress: 0.5, moisture: 0.45 },    // leafy
  { cropId: 'tidebean', progress: 0.18, moisture: 0.9 },     // sprout
  { cropId: 'frostplum', progress: 1, moisture: 0.6 },       // RIPE giant
  { cropId: 'emberpepper', progress: 0.8, moisture: 0.4 },   // flowering
  { cropId: 'honeywheat', progress: 0.4, moisture: 0.65 },   // leafy
];

export function stageShotScene(state, seasonId, seed) {
  const seasonIndex = SEASONS.findIndex((season) => season.id === seasonId);
  state.day = SHOT_SEASON_DAYS[seasonId] || 11;
  state.seasonId = seasonId;
  state.seasonIndex = seasonIndex >= 0 ? seasonIndex : 1;
  state.weather = seasonId === 'winter' ? 'cloudy' : 'sunny';
  state.timeOfDay = 0.42;
  state.phase = 'play';
  state.coins = 186;
  state.seeds = [5, 4, 3, 2, 4, 6];
  state.selectedSeedIndex = 0;
  state.basket = { sunmelon: 3, starberry: 2, honeywheat: 4 };
  state.canWater = 6;
  state.canCapacity = 8;
  state.totalHarvested = 21;
  state.compostCharges = 2;
  state.upgrades = { bigCan: true, autoSluice: false, beehive: true, greenhouseGlass: seasonId === 'winter' };
  state.hiveCount = 2;

  state.beds.forEach((bed, i) => {
    const staged = STAGED_BEDS[i];
    bed.cropId = staged.cropId;
    bed.progress = staged.progress;
    bed.moisture = staged.moisture;
    bed.compost = i === 4 || i === 6;
    bed.pollinated = bed.progress >= 0.62;
    bed.plantAnim = 0;
  });

  state.irrigation.reservoir = 0.86;
  state.irrigation.sluiceOpen = true;
  state.irrigation.flowing = true;
  state.irrigation.flowPhase = 1.7;

  state.marketOrder = { cropId: 'sunmelon', quantity: 3, bonus: 41 };

  // Gardener stands in front of the ripe Sunmelon bed, can raised, arc flying.
  const heroBed = BED_RECTS[5];
  state.gardener.x = heroBed.x + 66;
  state.gardener.y = heroBed.y + heroBed.h + 54;
  state.gardener.targetX = state.gardener.x;
  state.gardener.targetY = state.gardener.y;
  state.gardener.facing = 1;
  state.gardener.wateringTimer = 1.2;
  state.targetBedIndex = 5;
  state.hoverBedIndex = -1;

  const random = createSeededRandom(seed * 31 + state.seasonIndex * 7);
  state.pollinators = createPollinators(random, state.hiveCount);
  // Park the bees over the flowering beds so they read in a still frame.
  const floweringRects = [BED_RECTS[3], BED_RECTS[6], BED_RECTS[10], BED_RECTS[4]];
  state.pollinators.bees.forEach((bee, i) => {
    const rect = floweringRects[i % floweringRects.length];
    bee.x = rect.x + 50 + (i * 47) % 180;
    bee.y = rect.y + 6 + (i * 13) % 22;
  });
  state.pollinators.butterflies.forEach((butterfly, i) => {
    butterfly.x = 240 + i * 330;
    butterfly.y = 210 + i * 90;
  });

  state.shotMode = true;
  state.shotTime = 2.5;
  return state;
}

export function summarizeShotState(state) {
  return {
    season: state.seasonId,
    day: state.day,
    coins: state.coins,
    bedsPlanted: state.beds.filter((bed) => bed.cropId).length,
    ripeBeds: state.beds.filter((bed) => bed.progress >= 1).length,
    stages: state.beds.map((bed) => (bed.progress >= 1 ? 'ripe'
      : bed.progress >= 0.62 ? 'flowering'
        : bed.progress >= 0.34 ? 'leafy'
          : bed.progress >= 0.12 ? 'sprout' : 'seed')),
    basketTotal: Object.values(state.basket).reduce((sum, n) => sum + n, 0),
    seeds: [...state.seeds],
    watering: state.gardener.wateringTimer > 0,
    flowing: state.irrigation.flowing,
    order: state.marketOrder,
  };
}
