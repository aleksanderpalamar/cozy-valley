import { DAY_MINUTES, GAME_MINUTE } from '../time/timeConfig.js';
import { planDay } from './dayWeather.js';
import { BLOCKS_PER_DAY, BLOCK_MINUTES, TRANSITION_MINUTES, Weather } from './weatherConfig.js';

const HALF_TRANSITION = TRANSITION_MINUTES / 2;
const CLOCK_PRECISION = 1e-6;
const CHANGE_TIMES = Object.freeze([
  ...Array.from({ length: BLOCKS_PER_DAY }, (_, index) => (index + 1) * BLOCK_MINUTES - HALF_TRANSITION),
  DAY_MINUTES,
]);

const createOpeningDay = (day) => ({
  day,
  blocks: Array.from({ length: BLOCKS_PER_DAY }, () => ({ weather: Weather.SUNNY, intensity: 0.5 })),
});

export const createClimate = ({ seed, calendar, day }) => ({
  seed,
  today: createOpeningDay(day),
  tomorrow: planDay({ seed, calendar, day: day + 1 }),
});

export const advanceClimate = (climate, calendar, day) => {
  if (climate.today.day === day) return climate;
  const { seed, tomorrow } = climate;
  return {
    seed,
    today: tomorrow.day === day ? tomorrow : planDay({ seed, calendar, day }),
    tomorrow: planDay({ seed, calendar, day: day + 1 }),
  };
};

export const listBlocks = ({ today, tomorrow }) => [...today.blocks, tomorrow.blocks[0]];

export const blockAt = (climate, { minutes }) =>
  listBlocks(climate)[Math.floor((minutes + HALF_TRANSITION) / BLOCK_MINUTES)];

export const weatherOf = ({ climate, clock }) => blockAt(climate, clock).weather;

export const timeUntilChange = ({ minutes }) => {
  const next = CHANGE_TIMES.find((at) => at > minutes + CLOCK_PRECISION) ?? DAY_MINUTES + CHANGE_TIMES[0];
  return (next - minutes) * GAME_MINUTE;
};
