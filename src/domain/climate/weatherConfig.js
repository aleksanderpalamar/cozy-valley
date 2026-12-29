import { RegionId } from '../regionIds.js';
import { Season } from '../time/calendar.js';

export const Weather = Object.freeze({
  SUNNY: 'sunny',
  PARTLY_CLOUDY: 'partly-cloudy',
  CLOUDY: 'cloudy',
  RAIN: 'rain',
  FOG: 'fog',
  SNOW: 'snow',
});

const { SUNNY, PARTLY_CLOUDY, CLOUDY, RAIN, FOG, SNOW } = Weather;
const { SPRING, SUMMER, AUTUMN, WINTER } = Season;

export const SEASON_WEATHER = Object.freeze({
  [SPRING]: Object.freeze({ [SUNNY]: 34, [PARTLY_CLOUDY]: 26, [CLOUDY]: 14, [RAIN]: 20, [FOG]: 6 }),
  [SUMMER]: Object.freeze({ [SUNNY]: 52, [PARTLY_CLOUDY]: 26, [CLOUDY]: 8, [RAIN]: 12, [FOG]: 2 }),
  [AUTUMN]: Object.freeze({ [SUNNY]: 26, [PARTLY_CLOUDY]: 24, [CLOUDY]: 20, [RAIN]: 18, [FOG]: 12 }),
  [WINTER]: Object.freeze({ [SUNNY]: 24, [PARTLY_CLOUDY]: 20, [CLOUDY]: 20, [FOG]: 8, [SNOW]: 28 }),
});

export const NEARBY_WEATHER = Object.freeze({
  [SUNNY]: Object.freeze([PARTLY_CLOUDY]),
  [PARTLY_CLOUDY]: Object.freeze([SUNNY, CLOUDY]),
  [CLOUDY]: Object.freeze([PARTLY_CLOUDY]),
  [RAIN]: Object.freeze([CLOUDY]),
  [FOG]: Object.freeze([PARTLY_CLOUDY, CLOUDY]),
  [SNOW]: Object.freeze([CLOUDY]),
});

export const VARIATION_CHANCE = 0.35;
export const INTENSITY = Object.freeze({ lowest: 0.4, highest: 1 });
export const BLOCKS_PER_DAY = 3;
export const BLOCK_MINUTES = 480;
export const TRANSITION_MINUTES = 60;

const NO_ADJUSTMENT = Object.freeze({ rain: 1, snow: 1, fog: 1 });

const REGION_ADJUSTMENTS = Object.freeze({
  [RegionId.BEACH]: Object.freeze({ rain: 1, snow: 0.45, fog: 1.2 }),
  [RegionId.RUINS]: Object.freeze({ rain: 0.9, snow: 1.2, fog: 1.4 }),
  [RegionId.CEMETERY]: Object.freeze({ rain: 0.9, snow: 1.1, fog: 1.3 }),
  [RegionId.ROAD]: Object.freeze({ rain: 1, snow: 1, fog: 1.15 }),
  [RegionId.FOREST]: Object.freeze({ rain: 0.75, snow: 0.7, fog: 1.35 }),
});

export const adjustmentOf = (regionId) => REGION_ADJUSTMENTS[regionId] ?? NO_ADJUSTMENT;
