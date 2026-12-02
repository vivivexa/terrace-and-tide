// The four-season year of Terrace & Tide: 4 seasons x 7 days = 28 days,
// ending with the Solstice Feast. Each season owns a totally different
// palette so a screenshot reads its season at thumbnail size.

export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28;

export const SEASONS = [
  {
    id: 'spring',
    name: 'Spring',
    chipColor: '#ff9ec4',
    skyTop: '#ffd9e8',
    skyBottom: '#fff3d6',
    sea: '#7fd4c9',
    seaDeep: '#4aa8a2',
    stone: '#cbb7a4',
    stoneDark: '#a98f78',
    grass: '#8fd07a',
    foliage: '#5da84e',
    soilDry: '#d9b98c',
    soilWet: '#7a5230',
    accent: '#ff6fa5',
    sun: '#fff0a8',
    weatherWeights: { sunny: 0.45, cloudy: 0.3, rain: 0.25 },
  },
  {
    id: 'summer',
    name: 'Summer',
    chipColor: '#ffc93c',
    skyTop: '#5ec8f2',
    skyBottom: '#ffe9a8',
    sea: '#2fb7d8',
    seaDeep: '#1783b8',
    stone: '#e0c08a',
    stoneDark: '#b98f56',
    grass: '#58c24a',
    foliage: '#2f9e44',
    soilDry: '#e3c188',
    soilWet: '#6e4520',
    accent: '#ff8c42',
    sun: '#fff6b0',
    weatherWeights: { sunny: 0.6, cloudy: 0.25, rain: 0.15 },
  },
  {
    id: 'autumn',
    name: 'Autumn',
    chipColor: '#ff8c42',
    skyTop: '#ffb36b',
    skyBottom: '#ffe3b3',
    sea: '#5a9db8',
    seaDeep: '#35708c',
    stone: '#b98a68',
    stoneDark: '#8c5f42',
    grass: '#c98a3d',
    foliage: '#a85f2a',
    soilDry: '#cfa06e',
    soilWet: '#5f3a1e',
    accent: '#d94f30',
    sun: '#ffd98a',
    weatherWeights: { sunny: 0.4, cloudy: 0.35, rain: 0.25 },
  },
  {
    id: 'winter',
    name: 'Winter',
    chipColor: '#8fd0ff',
    skyTop: '#a8c8ec',
    skyBottom: '#eaf4ff',
    sea: '#7fb2d9',
    seaDeep: '#4a7fb0',
    stone: '#b9c4d4',
    stoneDark: '#8b99ad',
    grass: '#eaf4ff',
    foliage: '#3e7d6b',
    soilDry: '#cdbfae',
    soilWet: '#5a4632',
    accent: '#ffb347',
    sun: '#fff3c4',
    weatherWeights: { sunny: 0.3, cloudy: 0.4, rain: 0.3 },
  },
];

export function seasonIndexForDay(day) {
  return Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON));
}

export function dayInSeasonForDay(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function paletteForDay(day) {
  return SEASONS[seasonIndexForDay(day)];
}

export function rollDailyWeather(random, season) {
  const roll = random.next();
  const w = season.weatherWeights;
  if (roll < w.sunny) return 'sunny';
  if (roll < w.sunny + w.cloudy) return 'cloudy';
  return 'rain';
}

export function weatherLabel(weather) {
  if (weather === 'rain') return 'Rain';
  if (weather === 'cloudy') return 'Cloudy';
  return 'Sunny';
}
