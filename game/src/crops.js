// The six original crops of Terrace & Tide and their pure growth rules.
// This module has no DOM access so Node can import it for the 28-day
// simulation that proves a full year is playable end to end.

export const CROPS = [
  {
    id: 'sunmelon', name: 'Sunmelon', growDays: 4, waterNeed: 0.7,
    favoriteSeason: 'summer', sellPrice: 18, seedPrice: 8,
    fruitColor: '#ffd23c', leafColor: '#3f9e4d', flowerColor: '#ff9f43',
    blurb: 'A striped golden melon that loves long summer light.',
  },
  {
    id: 'tidebean', name: 'Tidebean', growDays: 3, waterNeed: 0.9,
    favoriteSeason: 'spring', sellPrice: 11, seedPrice: 5,
    fruitColor: '#2ec4b6', leafColor: '#2a9d6e', flowerColor: '#b8f1e8',
    blurb: 'Teal pods that swell whenever the channels run full.',
  },
  {
    id: 'emberpepper', name: 'Emberpepper', growDays: 3, waterNeed: 0.4,
    favoriteSeason: 'autumn', sellPrice: 14, seedPrice: 6,
    fruitColor: '#e63946', leafColor: '#4c956c', flowerColor: '#ffd166',
    blurb: 'A rust-red pepper with a warm autumn kick.',
  },
  {
    id: 'frostplum', name: 'Frostplum', growDays: 5, waterNeed: 0.5,
    favoriteSeason: 'winter', sellPrice: 20, seedPrice: 9,
    fruitColor: '#7b6fd6', leafColor: '#3e7d6b', flowerColor: '#dbeafe',
    blurb: 'A blue-violet plum that ripens under glass in winter.',
  },
  {
    id: 'honeywheat', name: 'Honeywheat', growDays: 2, waterNeed: 0.5,
    favoriteSeason: 'summer', sellPrice: 9, seedPrice: 4,
    fruitColor: '#f2b544', leafColor: '#7fb069', flowerColor: '#ffe8a3',
    blurb: 'Fast golden grain the bees cannot leave alone.',
  },
  {
    id: 'starberry', name: 'Starberry', growDays: 3, waterNeed: 0.6,
    favoriteSeason: 'spring', sellPrice: 15, seedPrice: 7,
    fruitColor: '#ff5d8f', leafColor: '#43aa5b', flowerColor: '#ffd6e7',
    blurb: 'A pink star-shaped berry that sparkles when ripe.',
  },
];

export function cropById(cropId) {
  return CROPS.find((crop) => crop.id === cropId) || null;
}

export function cropIndexById(cropId) {
  return CROPS.findIndex((crop) => crop.id === cropId);
}

// Growth stages: seed -> sprout -> leafy -> flowering -> ripe.
export function stageForProgress(progress) {
  if (progress >= 1) return 'ripe';
  if (progress >= 0.62) return 'flowering';
  if (progress >= 0.34) return 'leafy';
  if (progress >= 0.12) return 'sprout';
  return 'seed';
}

export function seasonAffinity(crop, seasonId) {
  return crop.favoriteSeason === seasonId ? 1.55 : 0.75;
}

export function moistureFactor(crop, moisture) {
  // Crops grow best near their water need and stall in dust-dry soil.
  const distance = Math.abs(moisture - crop.waterNeed);
  if (moisture < 0.12) return 0.25;
  return Math.max(0.45, 1.25 - distance * 1.1);
}

// One night of growth for a planted bed. Returns the new progress (0..1+).
export function growCropOvernight(bed, seasonId, options = {}) {
  const crop = cropById(bed.cropId);
  if (!crop || bed.progress >= 1) return bed.progress;
  let rate = (1 / crop.growDays) * seasonAffinity(crop, seasonId);
  rate *= moistureFactor(crop, bed.moisture);
  if (bed.compost) rate *= 1.45;
  if (options.greenhouseGlass && seasonId === 'winter') rate *= 1.5;
  if (options.raining) rate *= 1.1;
  return Math.min(1, bed.progress + rate);
}

// A small visible trickle of growth while the gardener works the terraces.
export function growCropDuringDay(bed, seasonId, dayFraction) {
  const crop = cropById(bed.cropId);
  if (!crop || bed.progress >= 1) return bed.progress;
  const rate = (0.3 / crop.growDays) * seasonAffinity(crop, seasonId)
    * moistureFactor(crop, bed.moisture) * dayFraction;
  return Math.min(1, bed.progress + rate);
}

export function harvestYieldForBed(bed, random) {
  if (!bed.cropId || bed.progress < 1) return 0;
  let yieldCount = 2;
  if (bed.pollinated) yieldCount += 1;
  if (bed.compost) yieldCount += 1;
  if (random && random.chance(0.35)) yieldCount += 1;
  return yieldCount;
}

export function sellPriceForCrop(crop, seasonId) {
  const bonus = crop.favoriteSeason === seasonId ? 1.5 : 1;
  return Math.round(crop.sellPrice * bonus);
}

export function feastRating(totalHarvested, coins) {
  const score = coins + totalHarvested * 6;
  if (score >= 650) return { stars: 5, label: 'Legendary Solstice Feast' };
  if (score >= 450) return { stars: 4, label: 'Bountiful Solstice Feast' };
  if (score >= 280) return { stars: 3, label: 'Hearty Solstice Feast' };
  if (score >= 140) return { stars: 2, label: 'Modest Solstice Feast' };
  return { stars: 1, label: 'Quiet Solstice Feast' };
}
