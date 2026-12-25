import { listBlocks } from './climate.js';
import { isOpenAir } from './shelter.js';
import { BLOCK_MINUTES, TRANSITION_MINUTES, Weather, adjustmentOf } from './weatherConfig.js';

const air = (cover, changes = {}) => ({ cover, rain: 0, snow: 0, fog: 0, ...changes });

export const CLEAR_AIR = Object.freeze(air(0));

const toAir = ({ weather, intensity }) => {
  switch (weather) {
    case Weather.PARTLY_CLOUDY:
      return air(0.35);
    case Weather.CLOUDY:
      return air(0.8);
    case Weather.RAIN:
      return air(0.95, { rain: intensity });
    case Weather.FOG:
      return air(0.55, { fog: intensity });
    case Weather.SNOW:
      return air(0.5, { snow: intensity });
    default:
      return air(0);
  }
};

const mapAir = (source, change) =>
  Object.fromEntries(Object.entries(source).map(([key, value]) => [key, change(value, key)]));

const mixAir = (from, to, amount) =>
  mapAir(from, (value, key) => value + (to[key] - value) * amount);

export const readAir = (climate, { minutes }) => {
  const blocks = listBlocks(climate).map(toAir);
  const index = Math.floor(minutes / BLOCK_MINUTES);
  const remaining = (index + 1) * BLOCK_MINUTES - minutes;
  const progress = Math.max(0, 1 - remaining / TRANSITION_MINUTES);
  return mixAir(blocks[index], blocks[index + 1], progress);
};

export const airIn = (regionId, { climate, clock }) => {
  if (!isOpenAir(regionId)) return CLEAR_AIR;
  const adjustment = adjustmentOf(regionId);
  return mapAir(readAir(climate, clock), (value, key) =>
    Math.min(1, value * (adjustment[key] ?? 1)),
  );
};
