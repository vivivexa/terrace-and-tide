// Soil moisture rules for Terrace & Tide. Moisture is per-bed, carries
// overnight, and drives both growth speed and the soil colour on screen:
// pale and dusty when dry, dark and rich when wet. Pure logic, no DOM.

export function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}

export function createBedState(index) {
  return {
    index,
    cropId: null,
    progress: 0,
    moisture: 0.35,
    compost: false,
    pollinated: false,
    plantAnim: 0,
    harvestAnim: 0,
    sparkleSeed: (index * 37 + 11) % 97,
  };
}

export function waterBedWithCan(bed, amount = 0.55) {
  bed.moisture = clamp01(bed.moisture + amount);
  return bed.moisture;
}

export function applyRainToBeds(beds, amount = 0.5) {
  for (const bed of beds) bed.moisture = clamp01(bed.moisture + amount);
}

export function drySoilOvernight(beds, weather) {
  const drying = weather === 'rain' ? -0.45 : weather === 'cloudy' ? 0.14 : 0.26;
  for (const bed of beds) bed.moisture = clamp01(bed.moisture - drying);
}

export function drySoilDuringDay(bed, weather, dayFraction) {
  const rate = weather === 'rain' ? -0.2 : weather === 'cloudy' ? 0.05 : 0.1;
  bed.moisture = clamp01(bed.moisture - rate * dayFraction);
}

export function soilNeedsWater(bed) {
  return bed.moisture < 0.55;
}

function mixChannel(a, b, t) {
  return Math.round(a + (b - a) * t);
}

export function soilColorForMoisture(moisture, palette) {
  const dry = palette.soilDry;
  const wet = palette.soilWet;
  const t = clamp01(moisture);
  const r = mixChannel(parseInt(dry.slice(1, 3), 16), parseInt(wet.slice(1, 3), 16), t);
  const g = mixChannel(parseInt(dry.slice(3, 5), 16), parseInt(wet.slice(3, 5), 16), t);
  const b = mixChannel(parseInt(dry.slice(5, 7), 16), parseInt(wet.slice(5, 7), 16), t);
  return `rgb(${r},${g},${b})`;
}
