import { Season, seasonOf } from '../time/calendar.js';
import { weatherOf } from './climate.js';
import { Weather } from './weatherConfig.js';

const SUMMER_SUN_DRYING = 1.25;

const DRYING_PACES = Object.freeze({
  [Weather.SUNNY]: 1,
  [Weather.PARTLY_CLOUDY]: 1,
  [Weather.CLOUDY]: 0.8,
  [Weather.FOG]: 0.7,
  [Weather.SNOW]: 0.6,
  [Weather.RAIN]: 0,
});

export const fieldOf = (state) => ({ season: seasonOf(state), weather: weatherOf(state) });

export const dryingPaceOf = ({ season, weather }) =>
  season === Season.SUMMER && weather === Weather.SUNNY ? SUMMER_SUN_DRYING : DRYING_PACES[weather];
