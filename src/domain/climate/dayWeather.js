import { dateOf } from '../time/calendar.js';
import { drawAt } from './randomDraw.js';
import {
  BLOCKS_PER_DAY,
  INTENSITY,
  NEARBY_WEATHER,
  SEASON_WEATHER,
  VARIATION_CHANCE,
  Weather,
} from './weatherConfig.js';

const Salt = Object.freeze({ KIND: 0, VARIATION: 10, NEIGHBOR: 20, INTENSITY: 30 });
const MORNING_BLOCK = 0;
const MAIN_BLOCK = 1;

const chooseKind = (season, draw) => {
  const chances = Object.entries(SEASON_WEATHER[season]);
  const total = chances.reduce((sum, [, weight]) => sum + weight, 0);
  let remaining = draw * total;
  const [weather] =
    chances.find(([, weight]) => {
      remaining -= weight;
      return remaining < 0;
    }) ?? chances.at(-1);
  return weather;
};

const pickOne = (options, draw) => options[Math.floor(draw * options.length)];

const mainBlockOf = (weather) => (weather === Weather.FOG ? MORNING_BLOCK : MAIN_BLOCK);

const isVaried = (weather, index, draw) => {
  if (index === mainBlockOf(weather)) return false;
  return (weather === Weather.FOG && index === MAIN_BLOCK) || draw < VARIATION_CHANCE;
};

const toIntensity = (draw) =>
  Math.round((INTENSITY.lowest + draw * (INTENSITY.highest - INTENSITY.lowest)) * 100) / 100;

export const planDay = ({ seed, calendar, day }) => {
  const draw = (salt, index = 0) => drawAt(seed, day, salt + index);
  const main = chooseKind(dateOf(calendar, day).season, draw(Salt.KIND));
  const blocks = Array.from({ length: BLOCKS_PER_DAY }, (_, index) => ({
    weather: isVaried(main, index, draw(Salt.VARIATION, index))
      ? pickOne(NEARBY_WEATHER[main], draw(Salt.NEIGHBOR, index))
      : main,
    intensity: toIntensity(draw(Salt.INTENSITY, index)),
  }));
  return { day, blocks };
};
