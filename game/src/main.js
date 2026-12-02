// Terrace & Tide — The Cliffside Garden.
// A 28-day gardening year on stone terraces above the sea: plant six
// strange crops, keep the soil wet, let the bees work, sell at the market
// boat, and earn your stars at the Solstice Feast. This module owns the
// game state and rules; rendering lives in the render-*.js modules.

import { createSeededRandom } from './random.js';
import {
  SEASONS, TOTAL_DAYS, seasonIndexForDay, paletteForDay, rollDailyWeather, weatherLabel,
} from './seasons.js';
import {
  CROPS, cropById, growCropOvernight, growCropDuringDay, harvestYieldForBed, feastRating,
} from './crops.js';
import {
  createBedState, waterBedWithCan, drySoilOvernight, drySoilDuringDay, soilNeedsWater,
} from './soil-and-water.js';
import {
  createIrrigationState, flowWaterDownChannels, toggleSluice, refillReservoirOvernight,
} from './irrigation.js';
import {
  createGardenerState, sendGardenerTo, updateGardenerMovement, startWateringAnimation, drawGardener,
} from './gardener.js';
import { createPollinators, updatePollinators, drawPollinators } from './bees-and-butterflies.js';
import {
  BOAT_RECT, createMarketOrder, sellBasketAtBoat, basketTotalCount, drawMarketBoat,
} from './market-boat.js';
import {
  VIEW, BED_RECTS, RESERVOIR_POSITION, bedRectAtPoint,
  drawSkyAndSea, drawTerracePlatforms, drawIrrigationChannels, drawReservoir,
  drawGreenhouse, drawBeehive, drawCompostHeap, drawDock, drawBeds, drawRain, drawGoldenHourTint,
} from './render-terraces.js';
import { drawSeasonCalendar } from './hud-calendar.js';
import {
  SEED_PACKET_RECTS, BASKET_RECT, CAN_GAUGE_RECT, SHOP_ITEMS, shopItemRects,
  drawSeedTray, drawToast, drawTitleScreen, drawShopOverlay, drawDaySummary, drawFeastScreen, drawPauseOverlay,
} from './hud-tray.js';
import { createInputState, attachInputListeners, movementVectorFromKeys, seedIndexFromKey } from './input.js';
import {
  ensureAudioStarted, playPlantSound, playWaterSound, playHarvestSound, playSellSound, playBuySound, playDaySound,
} from './audio.js';
import { stageShotScene, summarizeShotState } from './shots.js';

const DAY_LENGTH_SECONDS = 110;
const canvas = document.getElementById('game');
const statusElement = document.getElementById('status');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');

const urlParams = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(urlParams.get('seed') || '7', 10);
const shotParam = urlParams.get('shot');

function setStatus(text) {
  if (statusElement) statusElement.textContent = text;
}

function createInitialState(seed) {
  const random = createSeededRandom(seed);
  const beds = BED_RECTS.map((rect) => createBedState(rect.index));
  // An inherited garden: something ripe to harvest in the first minute.
  beds[4].cropId = 'starberry'; beds[4].progress = 1; beds[4].moisture = 0.7; beds[4].pollinated = true;
  beds[7].cropId = 'honeywheat'; beds[7].progress = 0.72; beds[7].moisture = 0.6;
  beds[9].cropId = 'tidebean'; beds[9].progress = 0.45; beds[9].moisture = 0.75;
  beds[2].cropId = 'emberpepper'; beds[2].progress = 0.2; beds[2].moisture = 0.5;
  const season = SEASONS[0];
  return {
    random,
    phase: 'title',
    day: 1,
    seasonId: season.id,
    seasonIndex: 0,
    weather: rollDailyWeather(random, season),
    timeOfDay: 0.08,
    coins: 60,
    seeds: [3, 3, 2, 2, 2, 2],
    selectedSeedIndex: 0,
    basket: {},
    beds,
    gardener: createGardenerState(),
    irrigation: createIrrigationState(),
    pollinators: createPollinators(random, 1),
    hiveCount: 1,
    marketOrder: createMarketOrder(random, season.id),
    canWater: 4,
    canCapacity: 4,
    compostCharges: 1,
    upgrades: { bigCan: false, autoSluice: false, beehive: false, greenhouseGlass: false },
    totalHarvested: 0,
    hoverBedIndex: -1,
    targetBedIndex: -1,
    toast: '',
    toastTimer: 0,
    summaryLines: [],
    shotMode: false,
    shotTime: 0,
  };
}

let state = createInitialState(Number.isFinite(seedParam) ? seedParam : 7);
const input = createInputState();

function showToast(text) {
  state.toast = text;
  state.toastTimer = 3.2;
  setStatus(text);
}

function bedStandPoint(bedIndex) {
  const rect = BED_RECTS[bedIndex];
  return { x: rect.x + rect.w / 2, y: Math.min(622, rect.y + rect.h + 42) };
}

function plantSeedInBed(bed) {
  const crop = CROPS[state.selectedSeedIndex];
  if (state.seeds[state.selectedSeedIndex] <= 0) {
    showToast(`No ${crop.name} seeds left — the boat shop sells more (B)`);
    return false;
  }
  state.seeds[state.selectedSeedIndex] -= 1;
  bed.cropId = crop.id;
  bed.progress = 0.02;
  bed.compost = false;
  bed.pollinated = false;
  bed.plantAnim = 1;
  playPlantSound();
  showToast(`Planted ${crop.name}. ${crop.blurb}`);
  return true;
}

function waterBedFromCan(bed) {
  if (state.canWater <= 0) {
    showToast('The can is empty — refill it at the reservoir or a channel');
    return false;
  }
  state.canWater -= 1;
  waterBedWithCan(bed);
  startWateringAnimation(state.gardener);
  playWaterSound();
  showToast(`Watered the ${cropById(bed.cropId)?.name || 'soil'}. Soil is dark and happy.`);
  return true;
}

function harvestRipeBed(bed) {
  const crop = cropById(bed.cropId);
  const yieldCount = harvestYieldForBed(bed, state.random);
  state.basket[bed.cropId] = (state.basket[bed.cropId] || 0) + yieldCount;
  state.totalHarvested += yieldCount;
  bed.cropId = null;
  bed.progress = 0;
  bed.compost = false;
  bed.pollinated = false;
  bed.harvestAnim = 1;
  playHarvestSound();
  showToast(`Harvested ${yieldCount}x ${crop ? crop.name : 'crop'} into the basket`);
  return true;
}

function tendBed(bedIndex) {
  const bed = state.beds[bedIndex];
  state.targetBedIndex = bedIndex;
  if (!bed.cropId) return plantSeedInBed(bed);
  if (bed.progress >= 1) return harvestRipeBed(bed);
  if (soilNeedsWater(bed)) return waterBedFromCan(bed);
  const crop = cropById(bed.cropId);
  showToast(`${crop ? crop.name : 'Crop'} is growing well. Press C to add compost.`);
  return true;
}

function applyCompostToBed(bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.cropId || bed.progress >= 1) {
    showToast('Compost helps a growing crop — pick a planted bed');
    return;
  }
  if (bed.compost) {
    showToast('That bed already has compost');
    return;
  }
  if (state.compostCharges <= 0) {
    showToast('No compost left — the boat shop sells more (B)');
    return;
  }
  state.compostCharges -= 1;
  bed.compost = true;
  playPlantSound();
  showToast('Compost worked in. Growth speeds up and yield rises.');
}

function nearestBedIndex(maxDistance = 9999) {
  let best = -1;
  let bestDistance = maxDistance;
  for (const rect of BED_RECTS) {
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2;
    const distance = Math.hypot(state.gardener.x - cx, state.gardener.y - cy);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = rect.index;
    }
  }
  return best;
}

function goTendBed(bedIndex) {
  const stand = bedStandPoint(bedIndex);
  state.targetBedIndex = bedIndex;
  sendGardenerTo(state.gardener, stand.x, stand.y, { type: 'tend', bedIndex });
}

function goSellAtBoat() {
  if (basketTotalCount(state.basket) === 0) {
    showToast('The basket is empty — harvest a ripe bed first');
    return;
  }
  sendGardenerTo(state.gardener, BOAT_RECT.x + 120, 566, { type: 'sell' });
}

function goRefillCan() {
  sendGardenerTo(
    state.gardener,
    RESERVOIR_POSITION.x + RESERVOIR_POSITION.w / 2,
    RESERVOIR_POSITION.y + RESERVOIR_POSITION.h + 46,
    { type: 'refill' },
  );
}

function completePendingAction(action) {
  if (!action) return;
  if (action.type === 'tend') tendBed(action.bedIndex);
  else if (action.type === 'sell') {
    const result = sellBasketAtBoat(state);
    if (result.soldCount > 0) {
      playSellSound();
      showToast(result.orderBonus > 0
        ? `Sold ${result.soldCount} crops for ${result.coinsEarned}c (order bonus +${result.orderBonus}c!)`
        : `Sold ${result.soldCount} crops for ${result.coinsEarned}c`);
    }
  } else if (action.type === 'refill') {
    state.canWater = state.canCapacity;
    playWaterSound();
    showToast('Watering can refilled at the reservoir');
  }
}

function buyShopItem(item) {
  const owned = item.kind === 'upgrade' && state.upgrades[item.upgrade];
  if (owned) {
    showToast('Already owned');
    return;
  }
  if (state.coins < item.price) {
    showToast(`Not enough coins for ${item.label}`);
    return;
  }
  state.coins -= item.price;
  if (item.kind === 'seed') {
    const index = CROPS.findIndex((crop) => crop.id === item.cropId);
    state.seeds[index] += item.amount;
    showToast(`Bought ${item.label}`);
  } else if (item.kind === 'compost') {
    state.compostCharges += item.amount;
    showToast('Bought compost x3 — press C beside a growing bed');
  } else if (item.upgrade === 'bigCan') {
    state.upgrades.bigCan = true;
    state.canCapacity = 8;
    state.canWater = 8;
    showToast('Big Watering Can! Eight waters per refill.');
  } else if (item.upgrade === 'autoSluice') {
    state.upgrades.autoSluice = true;
    state.irrigation.autoSluice = true;
    showToast('Auto Sluice installed — channels water thirsty beds by themselves.');
  } else if (item.upgrade === 'beehive') {
    state.upgrades.beehive = true;
    state.hiveCount += 1;
    state.pollinators = createPollinators(state.random, state.hiveCount);
    showToast('A second hive hums on the middle terrace. More pollination!');
  } else if (item.upgrade === 'greenhouseGlass') {
    state.upgrades.greenhouseGlass = true;
    showToast('Greenhouse Glass fitted — winter crops grow warm and fast.');
  }
  playBuySound();
}

function endDayAndSleep() {
  const ripeBefore = state.beds.filter((bed) => bed.progress >= 1).length;
  for (const bed of state.beds) {
    if (bed.cropId) {
      bed.progress = growCropOvernight(bed, state.seasonId, {
        greenhouseGlass: state.upgrades.greenhouseGlass,
        raining: state.weather === 'rain',
      });
    }
  }
  drySoilOvernight(state.beds, state.weather);
  refillReservoirOvernight(state, state.weather);
  state.canWater = state.canCapacity;
  state.day += 1;
  if (state.day > TOTAL_DAYS) {
    const result = sellBasketAtBoat(state);
    state.phase = 'feast';
    const rating = feastRating(state.totalHarvested, state.coins);
    setStatus(`Solstice Feast: ${rating.label}. ${state.coins} coins, ${state.totalHarvested} crops harvested.`);
    if (result.soldCount > 0) showToast('The boat bought the last basket for the feast');
    playDaySound();
    return;
  }
  state.seasonIndex = seasonIndexForDay(state.day);
  state.seasonId = SEASONS[state.seasonIndex].id;
  state.weather = rollDailyWeather(state.random, SEASONS[state.seasonIndex]);
  state.timeOfDay = 0.05;
  const ripeNow = state.beds.filter((bed) => bed.progress >= 1).length;
  const orderCrop = cropById(state.marketOrder.cropId);
  state.summaryLines = [
    `${SEASONS[state.seasonIndex].name} · ${weatherLabel(state.weather)} today`,
    ripeNow > ripeBefore ? `${ripeNow - ripeBefore} bed(s) ripened overnight — harvest them!` : `${ripeNow} ripe bed(s) waiting`,
    `Boat order: ${state.marketOrder.quantity}x ${orderCrop ? orderCrop.name : ''} for +${state.marketOrder.bonus}c`,
    `Coins: ${state.coins} · Basket: ${basketTotalCount(state.basket)}`,
  ];
  state.phase = 'summary';
  playDaySound();
  setStatus(`Day ${state.day} dawns. ${state.summaryLines.join(' ')}`);
}

function resetYear() {
  state = createInitialState(Number.isFinite(seedParam) ? seedParam : 7);
  state.phase = 'play';
  showToast('A new gardening year begins. The Starberry bed is ripe!');
}

function startGame() {
  ensureAudioStarted();
  state.phase = 'play';
  showToast('Click a bed to tend it. The sparkling Starberry bed is ripe!');
  setStatus('Terrace and Tide. Day 1 of 28. Click a bed to tend it, or press E beside one.');
}

function handleClick(x, y) {
  ensureAudioStarted();
  if (state.shotMode) return;
  if (state.phase === 'title') { startGame(); return; }
  if (state.phase === 'summary') { state.phase = 'play'; return; }
  if (state.phase === 'feast') { resetYear(); return; }
  if (state.phase === 'pause') { state.phase = 'play'; return; }
  if (state.phase === 'shop') {
    const rects = shopItemRects();
    const hit = rects.findIndex((rect) => x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h);
    if (hit >= 0) buyShopItem(SHOP_ITEMS[hit]);
    else if (x < 300 || x > 980 || y < 96 || y > 616) state.phase = 'play';
    return;
  }
  if (state.phase !== 'play') return;

  const seedHit = SEED_PACKET_RECTS.findIndex(
    (rect) => x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h + 6,
  );
  if (seedHit >= 0) {
    state.selectedSeedIndex = seedHit;
    showToast(`${CROPS[seedHit].name} seeds selected (${state.seeds[seedHit]} left)`);
    return;
  }
  if (x >= BASKET_RECT.x && x <= BASKET_RECT.x + BASKET_RECT.w && y >= BASKET_RECT.y) {
    goSellAtBoat();
    return;
  }
  if (x >= CAN_GAUGE_RECT.x && x <= CAN_GAUGE_RECT.x + CAN_GAUGE_RECT.w && y >= CAN_GAUGE_RECT.y) {
    goRefillCan();
    return;
  }
  if (x >= BOAT_RECT.x && x <= BOAT_RECT.x + BOAT_RECT.w && y >= BOAT_RECT.y - 60) {
    goSellAtBoat();
    return;
  }
  if (x >= RESERVOIR_POSITION.x - 6 && x <= RESERVOIR_POSITION.x + RESERVOIR_POSITION.w + 6
    && y >= RESERVOIR_POSITION.y - 16 && y <= RESERVOIR_POSITION.y + RESERVOIR_POSITION.h) {
    goRefillCan();
    return;
  }
  const bedRect = bedRectAtPoint(x, y);
  if (bedRect) {
    goTendBed(bedRect.index);
    return;
  }
  sendGardenerTo(state.gardener, Math.max(30, Math.min(1250, x)), Math.max(150, Math.min(622, y)), null);
}

function handleKey(key) {
  ensureAudioStarted();
  if (state.shotMode) return;
  if (key === 'enter') {
    if (state.phase === 'title') startGame();
    else if (state.phase === 'summary') state.phase = 'play';
    else if (state.phase === 'feast') resetYear();
    return;
  }
  if (key === 'p') {
    if (state.phase === 'play') state.phase = 'pause';
    else if (state.phase === 'pause') state.phase = 'play';
    return;
  }
  if (key === 'b' || key === 'escape') {
    if (state.phase === 'play') state.phase = 'shop';
    else if (state.phase === 'shop') state.phase = 'play';
    return;
  }
  if (state.phase !== 'play') return;
  const seedIndex = seedIndexFromKey(key);
  if (seedIndex >= 0) {
    state.selectedSeedIndex = seedIndex;
    showToast(`${CROPS[seedIndex].name} seeds selected (${state.seeds[seedIndex]} left)`);
    return;
  }
  if (key === 'e') {
    const index = nearestBedIndex(220);
    if (index >= 0) {
      const stand = bedStandPoint(index);
      const distance = Math.hypot(state.gardener.x - stand.x, state.gardener.y - stand.y);
      if (distance < 30) tendBed(index);
      else goTendBed(index);
    }
  } else if (key === 'f') goSellAtBoat();
  else if (key === 'c') {
    const index = nearestBedIndex(240);
    if (index >= 0) applyCompostToBed(index);
  } else if (key === 'g') {
    const open = toggleSluice(state);
    showToast(open ? 'Sluice opened — water flows to the lower beds' : 'Sluice closed');
  }
}

function handleHover(x, y) {
  const rect = bedRectAtPoint(x, y);
  state.hoverBedIndex = rect ? rect.index : -1;
  canvas.style.cursor = rect ? 'pointer' : 'default';
}

attachInputListeners(canvas, input, { onClick: handleClick, onKey: handleKey, onHover: handleHover });

function updateGame(dtSeconds) {
  if (state.phase !== 'play') return;
  state.timeOfDay += dtSeconds / DAY_LENGTH_SECONDS;
  const dayFraction = dtSeconds / DAY_LENGTH_SECONDS;

  for (const bed of state.beds) {
    if (bed.cropId) {
      bed.progress = growCropDuringDay(bed, state.seasonId, dayFraction);
      drySoilDuringDay(bed, state.weather, dayFraction);
    }
    if (bed.plantAnim > 0) bed.plantAnim = Math.max(0, bed.plantAnim - dtSeconds * 1.6);
    if (bed.harvestAnim > 0) bed.harvestAnim = Math.max(0, bed.harvestAnim - dtSeconds * 1.6);
  }
  flowWaterDownChannels(state, state.beds, dtSeconds, state.weather);
  updatePollinators(state, BED_RECTS, dtSeconds, performance.now() / 1000);

  const move = movementVectorFromKeys(input);
  if (move.dx !== 0 || move.dy !== 0) {
    state.gardener.x = Math.max(30, Math.min(1250, state.gardener.x + move.dx * state.gardener.speed * dtSeconds));
    state.gardener.y = Math.max(150, Math.min(622, state.gardener.y + move.dy * state.gardener.speed * dtSeconds));
    state.gardener.targetX = state.gardener.x;
    state.gardener.targetY = state.gardener.y;
    state.gardener.pendingAction = null;
    state.gardener.facing = move.dx !== 0 ? Math.sign(move.dx) : state.gardener.facing;
    state.gardener.walkPhase += dtSeconds * 11;
  } else {
    const arrived = updateGardenerMovement(state.gardener, dtSeconds);
    if (arrived && state.gardener.pendingAction) {
      const action = state.gardener.pendingAction;
      state.gardener.pendingAction = null;
      completePendingAction(action);
    }
  }
  if (state.gardener.wateringTimer > 0) {
    state.gardener.wateringTimer = Math.max(0, state.gardener.wateringTimer - dtSeconds);
  }
  if (state.toastTimer > 0) state.toastTimer = Math.max(0, state.toastTimer - dtSeconds);

  if (state.timeOfDay >= 1) endDayAndSleep();
}

function renderGame(timeSeconds) {
  const palette = paletteForDay(state.day);
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawSkyAndSea(ctx, state, palette, timeSeconds);
  drawGreenhouse(ctx, state, palette, timeSeconds);
  drawTerracePlatforms(ctx, state, palette);
  drawIrrigationChannels(ctx, state, palette, timeSeconds);
  drawReservoir(ctx, state, palette);
  drawBeds(ctx, state, palette, timeSeconds);
  drawCompostHeap(ctx, state, timeSeconds);
  drawBeehive(ctx, state);
  drawDock(ctx, palette);
  drawMarketBoat(ctx, state, palette, timeSeconds);
  drawPollinators(ctx, state, timeSeconds);
  drawGardener(ctx, state.gardener, timeSeconds);
  drawRain(ctx, state, timeSeconds);
  drawGoldenHourTint(ctx, state);
  drawSeasonCalendar(ctx, state);
  drawSeedTray(ctx, state);
  drawToast(ctx, state);
  if (state.phase === 'title') drawTitleScreen(ctx, state, timeSeconds);
  else if (state.phase === 'shop') drawShopOverlay(ctx, state);
  else if (state.phase === 'summary') drawDaySummary(ctx, state);
  else if (state.phase === 'feast') drawFeastScreen(ctx, state);
  else if (state.phase === 'pause') drawPauseOverlay(ctx);
}

// Debug hooks used by the Playwright playtest driver (invisible in play).
window.__tt = {
  summary() {
    return {
      phase: state.phase,
      day: state.day,
      seasonId: state.seasonId,
      coins: state.coins,
      seeds: [...state.seeds],
      basketTotal: basketTotalCount(state.basket),
      canWater: state.canWater,
      beds: state.beds.map((bed) => ({
        index: bed.index, cropId: bed.cropId, progress: bed.progress, moisture: bed.moisture,
      })),
    };
  },
  bedCenter(index) {
    const rect = BED_RECTS[index];
    return { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 };
  },
  emptyBed() {
    const bed = state.beds.find((candidate) => !candidate.cropId);
    return bed ? bed.index : -1;
  },
  ripeBed() {
    const bed = state.beds.find((candidate) => candidate.cropId && candidate.progress >= 1);
    return bed ? bed.index : -1;
  },
  boatCenter() {
    return { x: BOAT_RECT.x + BOAT_RECT.w / 2, y: BOAT_RECT.y + 40 };
  },
  shopItemCenter(itemId) {
    const index = SHOP_ITEMS.findIndex((item) => item.id === itemId);
    if (index < 0) return null;
    const rect = shopItemRects()[index];
    return { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 };
  },
};

if (shotParam && SEASONS.some((season) => season.id === shotParam)) {
  stageShotScene(state, shotParam, Number.isFinite(seedParam) ? seedParam : 7);
  renderGame(state.shotTime);
  window.__shotState = summarizeShotState(state);
  window.__shotReady = true;
  setStatus(`Terrace and Tide screenshot staging: ${shotParam}.`);
} else {
  setStatus('Terrace and Tide. Press Enter to garden the cliffside terraces.');
}

let lastTimestamp = performance.now();
function gameLoop(now) {
  const dtSeconds = Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  if (state.shotMode) {
    renderGame(state.shotTime);
  } else {
    updateGame(dtSeconds);
    renderGame(now / 1000);
  }
  requestAnimationFrame(gameLoop);
}
requestAnimationFrame(gameLoop);
