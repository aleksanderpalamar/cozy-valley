import { Need } from '../needsConfig.js';
import { Season, seasonOf } from '../time/calendar.js';
import { atTime } from '../time/timeConfig.js';
import { weatherOf } from './climate.js';
import { isOpenAir } from './shelter.js';
import { Weather } from './weatherConfig.js';

const toll = (satiety, hydration, effort) =>
  Object.freeze({ [Need.SATIETY]: satiety, [Need.HYDRATION]: hydration, effort });

export const NO_TOLL = toll(1, 1, 1);
const HEAT = toll(1, 1.25, 1.1);
const COLD = toll(1.15, 1, 1);
const SNOWFALL = toll(1.2, 1, 1.1);

const HOT_WEATHER = Object.freeze([Weather.SUNNY, Weather.PARTLY_CLOUDY]);
const HOT_HOURS = Object.freeze({ from: atTime(10), to: atTime(17) });

const isHot = (weather, { minutes }) =>
  HOT_WEATHER.includes(weather) && minutes >= HOT_HOURS.from && minutes < HOT_HOURS.to;

export const tollOf = (state) => {
  if (!isOpenAir(state.location?.regionId)) return NO_TOLL;
  const weather = weatherOf(state);
  switch (seasonOf(state)) {
    case Season.SUMMER:
      return isHot(weather, state.clock) ? HEAT : NO_TOLL;
    case Season.WINTER:
      return weather === Weather.SNOW ? SNOWFALL : COLD;
    default:
      return NO_TOLL;
  }
};
