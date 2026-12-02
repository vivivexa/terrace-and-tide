// Deterministic screenshot staging for Terrace & Tide. A query like
// ?shot=summer&seed=7 freezes the garden in a judge-friendly pose, but
// each season stages a DIFFERENT moment of the 28-day year so the four
// screenshots read as one garden growing up, not one scene recoloured:
//   spring (Day 3)  - the gardener has just planted a Starberry bed;
//                     mostly seeds and sprouts, an almost-empty basket.
//   summer (Day 11) - the cover: the gardener mid-watering with the
//                     droplet arc flying, beds at all five stages.
//   autumn (Day 20) - harvest peak: the gardener has just picked a
//                     Sunmelon bed bare, the basket is full and the
//                     boat order is covered.
//   winter (Day 28) - the Solstice Feast panel over the mature winter
//                     garden, the greenhouse glowing warm.
// Every number on screen comes from real game state staged here (coins,
// basket contents priced by the seasonal sell-price rules, the feast
// rating computed by feastRating) - nothing is painted-on text.

import { createSeededRandom } from './random.js';
import { SEASONS } from './seasons.js';
import { cropById, stageForProgress, feastRating } from './crops.js';
import { basketValue } from './market-boat.js';
import { createPollinators } from './bees-and-butterflies.js';
import { BED_RECTS } from './render-terraces.js';

export const SHOT_SEASON_DAYS = { spring: 3, summer: 11, autumn: 20, winter: 28 };

// One staged bed: crop id (null = bare soil), growth progress, moisture.
function stagedBed(crop, progress, moisture, extra = {}) {
  return { crop, progress, moisture, ...extra };
}

const SHOT_SCENES = {
  spring: {
    day: 3, weather: 'rain', timeOfDay: 0.3, phase: 'play',
    coins: 24, seeds: [2, 1, 2, 1, 2, 1], selectedSeedIndex: 5,
    basket: { starberry: 1 }, canWater: 3, canCapacity: 4,
    totalHarvested: 3, compostCharges: 0,
    upgrades: { bigCan: false, autoSluice: false, beehive: false, greenhouseGlass: false },
    hiveCount: 1, reservoir: 1, sluiceOpen: true, flowing: true, flowPhase: 1.7,
    order: { cropId: 'tidebean', quantity: 3, bonus: 47 },
    gardener: { x: 430, y: 452, facing: 1, wateringTimer: 0 },
    targetBedIndex: 5,
    toast: () => `Planted ${cropById('starberry').name}. ${cropById('starberry').blurb}`,
    beeMode: 'leafy',
    butterflies: [[300, 190], [640, 150], [980, 210]],
    beds: [
      stagedBed('tidebean', 0.18, 0.92),    // sprout
      stagedBed('starberry', 0.05, 0.85),   // seed
      stagedBed('honeywheat', 0.4, 0.8),    // leafy
      stagedBed(null, 0, 0.7),              // still to plant
      stagedBed('starberry', 0.45, 0.85, { compost: true }), // leafy
      stagedBed('starberry', 0.02, 0.9, { plantAnim: 0.55 }), // just planted
      stagedBed('tidebean', 0.25, 0.95),    // sprout
      stagedBed(null, 0, 0.65),             // still to plant
      stagedBed('honeywheat', 0.15, 0.9),   // sprout
      stagedBed('tidebean', 0.08, 0.88),    // seed
      stagedBed('emberpepper', 0.38, 0.75), // leafy
      stagedBed('frostplum', 0.05, 0.8),    // seed
    ],
  },
  summer: {
    day: 11, weather: 'sunny', timeOfDay: 0.42, phase: 'play',
    coins: 186, seeds: [5, 4, 3, 2, 4, 6], selectedSeedIndex: 0,
    basket: { sunmelon: 3, starberry: 2, honeywheat: 4 }, canWater: 6, canCapacity: 8,
    totalHarvested: 21, compostCharges: 2,
    upgrades: { bigCan: true, autoSluice: false, beehive: true, greenhouseGlass: false },
    hiveCount: 2, reservoir: 0.86, sluiceOpen: true, flowing: true, flowPhase: 1.7,
    order: { cropId: 'sunmelon', quantity: 3, bonus: 41 },
    // Stands right of the two ripe giants so the can and its droplet arc
    // stay clear of the giant fruit; the arc lands on the bed below.
    gardener: { x: 764, y: 452, facing: 1, wateringTimer: 1.2 },
    targetBedIndex: 6,
    toast: () => `Watered the ${cropById('sunmelon').name}. Soil is dark and happy.`,
    beeMode: 'flowers',
    butterflies: [[240, 210], [760, 148], [1080, 230]],
    beds: [
      stagedBed('starberry', 0.05, 0.7),    // seed
      stagedBed('tidebean', 0.2, 0.85),     // sprout
      stagedBed('emberpepper', 0.45, 0.5),  // leafy
      stagedBed('honeywheat', 0.75, 0.62),  // flowering
      stagedBed('sunmelon', 1, 0.8, { compost: true }), // RIPE giant
      stagedBed('starberry', 1, 0.7),       // RIPE giant
      stagedBed('sunmelon', 0.7, 0.55, { compost: true }), // flowering
      stagedBed('frostplum', 0.5, 0.45),    // leafy
      stagedBed('tidebean', 0.18, 0.9),     // sprout
      stagedBed('frostplum', 0.42, 0.6),    // leafy, small under the arc
      stagedBed('emberpepper', 0.8, 0.4),   // flowering
      stagedBed('frostplum', 0.05, 0.55),   // seed, clear of the order bubble
    ],
  },
  autumn: {
    day: 20, weather: 'sunny', timeOfDay: 0.55, phase: 'play',
    coins: 340, seeds: [1, 0, 2, 1, 0, 2], selectedSeedIndex: 2,
    basket: { sunmelon: 4, emberpepper: 4, honeywheat: 3, starberry: 3 },
    canWater: 5, canCapacity: 8,
    totalHarvested: 68, compostCharges: 2,
    upgrades: { bigCan: true, autoSluice: true, beehive: true, greenhouseGlass: false },
    hiveCount: 2, reservoir: 0.62, sluiceOpen: true, flowing: true, flowPhase: 1.7,
    order: { cropId: 'emberpepper', quantity: 3, bonus: 52 },
    gardener: { x: 425, y: 452, facing: 1, wateringTimer: 0 },
    targetBedIndex: 5,
    toast: () => `Harvested 3x ${cropById('sunmelon').name} into the basket`,
    beeMode: 'flowers',
    butterflies: [[280, 200], [620, 138], [1020, 220]],
    beds: [
      stagedBed('emberpepper', 1, 0.55, { compost: true }), // RIPE giant
      stagedBed('sunmelon', 0.78, 0.6),     // flowering
      stagedBed('honeywheat', 1, 0.5),       // RIPE giant
      stagedBed('emberpepper', 0.85, 0.45, { compost: true }), // flowering
      stagedBed('starberry', 1, 0.65),       // RIPE giant
      stagedBed(null, 0, 0.6, { harvestAnim: 1 }), // just harvested bare
      stagedBed('tidebean', 0.7, 0.7),      // flowering
      stagedBed('frostplum', 0.48, 0.5),    // leafy
      stagedBed('honeywheat', 0.8, 0.55),   // flowering
      stagedBed('emberpepper', 1, 0.5, { compost: true }), // RIPE giant
      stagedBed('sunmelon', 1, 0.6),        // RIPE giant
      stagedBed('tidebean', 0.06, 0.75),    // succession seed
    ],
  },
  winter: {
    day: 28, weather: 'cloudy', timeOfDay: 0.5, phase: 'feast',
    coins: 520, seeds: [2, 1, 0, 3, 1, 0], selectedSeedIndex: 3,
    basket: {}, canWater: 8, canCapacity: 8,
    totalHarvested: 84, compostCharges: 1,
    upgrades: { bigCan: true, autoSluice: true, beehive: true, greenhouseGlass: true },
    hiveCount: 2, reservoir: 0.5, sluiceOpen: true, flowing: true, flowPhase: 1.7,
    order: { cropId: 'frostplum', quantity: 3, bonus: 53 },
    // On the dock beside the compost heap, clear of the feast panel.
    gardener: { x: 150, y: 538, facing: 1, wateringTimer: 0 },
    targetBedIndex: -1,
    toast: () => 'The boat bought the last basket for the feast',
    beeMode: 'hive',
    butterflies: [[900, 130], [1030, 118], [1100, 150]],
    beds: [
      stagedBed('frostplum', 1, 0.6, { compost: true }), // RIPE giant
      stagedBed('starberry', 0.8, 0.55),    // flowering
      stagedBed('honeywheat', 1, 0.5),      // RIPE giant
      stagedBed('frostplum', 1, 0.65, { compost: true }), // RIPE giant
      stagedBed('starberry', 1, 0.6),       // RIPE giant
      stagedBed('sunmelon', 0.72, 0.5),     // flowering
      stagedBed('emberpepper', 0.5, 0.45),  // leafy
      stagedBed('honeywheat', 1, 0.55),     // RIPE giant
      stagedBed('emberpepper', 0.82, 0.5),  // flowering
      stagedBed('frostplum', 0.88, 0.6, { compost: true }), // flowering
      stagedBed('tidebean', 0.25, 0.7),     // sprout under glass succession
      stagedBed('frostplum', 1, 0.62),      // RIPE giant
    ],
  },
};

function parkBeesForShot(state, beeMode) {
  const floweringRects = state.beds
    .filter((bed) => bed.cropId && bed.progress >= 0.62)
    .map((bed) => BED_RECTS[bed.index]);
  const leafyRects = state.beds
    .filter((bed) => bed.cropId && bed.progress >= 0.34 && bed.progress < 0.62)
    .map((bed) => BED_RECTS[bed.index]);
  state.pollinators.bees.forEach((bee, i) => {
    if (beeMode === 'hive' && i < 7) {
      // Winter: most bees cluster at the hive, a few still work flowers.
      // The cluster stays above the HIVE sign so it never covers it.
      bee.x = 1180 + ((i * 23) % 70);
      bee.y = 316 + ((i * 15) % 28);
      return;
    }
    // Winter flower bees work the left column, clear of the feast
    // panel and the boat order bubble on the right.
    const rects = beeMode === 'leafy'
      ? leafyRects
      : beeMode === 'hive'
        ? floweringRects.filter((rect) => rect.x < 340)
        : floweringRects;
    const rect = rects[i % rects.length];
    // Flower height inside the bed, well below the stage label chip
    // that sits above the bed frame, so bees never cover a label.
    bee.x = rect.x + 64 + ((i * 53) % 168);
    bee.y = rect.y + 40 + ((i * 11) % 12);
  });
}

export function stageShotScene(state, seasonId, seed) {
  const scene = SHOT_SCENES[seasonId] || SHOT_SCENES.summer;
  const seasonIndex = SEASONS.findIndex((season) => season.id === seasonId);
  state.day = scene.day;
  state.seasonId = seasonId;
  state.seasonIndex = seasonIndex >= 0 ? seasonIndex : 1;
  state.weather = scene.weather;
  state.timeOfDay = scene.timeOfDay;
  state.phase = scene.phase;
  state.coins = scene.coins;
  state.seeds = [...scene.seeds];
  state.selectedSeedIndex = scene.selectedSeedIndex;
  state.basket = { ...scene.basket };
  state.canWater = scene.canWater;
  state.canCapacity = scene.canCapacity;
  state.totalHarvested = scene.totalHarvested;
  state.compostCharges = scene.compostCharges;
  state.upgrades = { ...scene.upgrades };
  state.hiveCount = scene.hiveCount;

  state.beds.forEach((bed, i) => {
    const staged = scene.beds[i];
    bed.cropId = staged.crop;
    bed.progress = staged.progress;
    bed.moisture = staged.moisture;
    bed.compost = Boolean(staged.compost);
    bed.pollinated = bed.progress >= 0.62;
    bed.plantAnim = staged.plantAnim || 0;
    bed.harvestAnim = staged.harvestAnim || 0;
  });

  state.irrigation.reservoir = scene.reservoir;
  state.irrigation.sluiceOpen = scene.sluiceOpen;
  state.irrigation.flowing = scene.flowing;
  state.irrigation.flowPhase = scene.flowPhase;
  state.irrigation.autoSluice = scene.upgrades.autoSluice;

  state.marketOrder = { ...scene.order };

  state.gardener.x = scene.gardener.x;
  state.gardener.y = scene.gardener.y;
  state.gardener.targetX = scene.gardener.x;
  state.gardener.targetY = scene.gardener.y;
  state.gardener.facing = scene.gardener.facing;
  state.gardener.wateringTimer = scene.gardener.wateringTimer;
  state.gardener.walkPhase = 0;
  state.gardener.pendingAction = null;
  state.targetBedIndex = scene.targetBedIndex;
  state.hoverBedIndex = -1;

  state.toast = scene.toast();
  state.toastTimer = 3.2;

  const random = createSeededRandom(seed * 31 + state.seasonIndex * 7);
  state.pollinators = createPollinators(random, state.hiveCount);
  parkBeesForShot(state, scene.beeMode);
  state.pollinators.butterflies.forEach((butterfly, i) => {
    const [bx, by] = scene.butterflies[i % scene.butterflies.length];
    butterfly.x = bx;
    butterfly.y = by;
  });

  state.shotMode = true;
  state.shotTime = 2.5;
  return state;
}

export function summarizeShotState(state) {
  const summary = {
    season: state.seasonId,
    day: state.day,
    phase: state.phase,
    coins: state.coins,
    bedsPlanted: state.beds.filter((bed) => bed.cropId).length,
    ripeBeds: state.beds.filter((bed) => bed.cropId && bed.progress >= 1).length,
    stages: state.beds.map((bed) => (bed.cropId ? stageForProgress(bed.progress) : 'empty')),
    basketTotal: Object.values(state.basket).reduce((sum, n) => sum + n, 0),
    basketValue: basketValue(state.basket, state.seasonId),
    seeds: [...state.seeds],
    watering: state.gardener.wateringTimer > 0,
    flowing: state.irrigation.flowing,
    order: state.marketOrder,
    orderCovered: (state.basket[state.marketOrder.cropId] || 0) >= state.marketOrder.quantity,
    totalHarvested: state.totalHarvested,
  };
  if (state.phase === 'feast') {
    const rating = feastRating(state.totalHarvested, state.coins);
    summary.feastStars = rating.stars;
    summary.feastLabel = rating.label;
  }
  return summary;
}
