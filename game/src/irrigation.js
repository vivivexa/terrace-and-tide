// Irrigation for Terrace & Tide: a hilltop reservoir feeds two stone
// channels between the terraces. Opening the sluice lets water flow down
// to the beds below; rain refills the reservoir. Pure state updates here,
// the animated water itself is drawn by render-terraces.js.

import { clamp01 } from './soil-and-water.js';

export function createIrrigationState() {
  return {
    reservoir: 0.8,
    sluiceOpen: true,
    autoSluice: false,
    flowPhase: 0,
    flowing: false,
  };
}

// Beds 4-7 sit below channel one, beds 8-11 below channel two.
export function bedsBelowChannel(channelIndex) {
  return channelIndex === 0 ? [4, 5, 6, 7] : [8, 9, 10, 11];
}

export function flowWaterDownChannels(state, beds, dtSeconds, weather) {
  const irrigation = state.irrigation;
  if (weather === 'rain') {
    irrigation.reservoir = clamp01(irrigation.reservoir + dtSeconds * 0.05);
  }
  if (irrigation.autoSluice) {
    const anyThirsty = beds.some((bed) => bed.cropId && bed.moisture < 0.5);
    irrigation.sluiceOpen = anyThirsty && irrigation.reservoir > 0.02;
  }
  irrigation.flowing = irrigation.sluiceOpen && irrigation.reservoir > 0.01;
  if (!irrigation.flowing) return;
  irrigation.flowPhase += dtSeconds * 2.2;
  irrigation.reservoir = clamp01(irrigation.reservoir - dtSeconds * 0.012);
  for (const channelIndex of [0, 1]) {
    for (const bedIndex of bedsBelowChannel(channelIndex)) {
      const bed = beds[bedIndex];
      if (bed.moisture < 0.78) {
        bed.moisture = clamp01(bed.moisture + dtSeconds * 0.05);
      }
    }
  }
}

export function toggleSluice(state) {
  state.irrigation.sluiceOpen = !state.irrigation.sluiceOpen;
  return state.irrigation.sluiceOpen;
}

export function refillReservoirOvernight(state, weather) {
  const refill = weather === 'rain' ? 0.65 : weather === 'cloudy' ? 0.18 : 0.08;
  state.irrigation.reservoir = clamp01(state.irrigation.reservoir + refill);
}
