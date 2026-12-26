import { Weather } from './climate/weatherConfig.js';
import { Prop } from './props.js';
import { Season } from './time/calendar.js';
import { GAME_HOUR } from './time/timeConfig.js';

const DAY = 24 * GAME_HOUR;

export const GRACE_MS = 3 * DAY;
export const STAGGER_HOURS = 24;
export const THICKET_PERCENT = 30;

const stage = (prop, days, breaksSoil = false) =>
  Object.freeze({ prop, growthMs: days * DAY, breaksSoil });

export const WILD_STAGES = Object.freeze([
  stage(Prop.WEED_SPROUTS, 3),
  stage(Prop.WEED_GRASS, 5),
  stage(Prop.WEED_DENSE, 8, true),
  stage(Prop.WEED_THICKET, 12, true),
]);

export const SEASON_VIGOR = Object.freeze({
  [Season.SPRING]: 1,
  [Season.SUMMER]: 1.2,
  [Season.AUTUMN]: 0.7,
  [Season.WINTER]: 0.35,
});

export const WEATHER_VIGOR = Object.freeze({
  [Weather.SUNNY]: 1,
  [Weather.PARTLY_CLOUDY]: 1,
  [Weather.CLOUDY]: 1,
  [Weather.FOG]: 1,
  [Weather.RAIN]: 1.25,
  [Weather.SNOW]: 0.7,
});
