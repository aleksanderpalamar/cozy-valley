import {
  DAY_MINUTES,
  FIRST_MORNING,
  GAME_MINUTE,
  HOUR_MINUTES,
  REAL_MINUTES_PER_DAY,
} from './timeConfig.js';

const REAL_MINUTE_MS = 60_000;
const GAME_TIME_PER_REAL_MS =
  (DAY_MINUTES * GAME_MINUTE) / (REAL_MINUTES_PER_DAY * REAL_MINUTE_MS);

const padded = (value) => String(value).padStart(2, '0');

export const createClock = () => ({ ...FIRST_MORNING });

export const toGameTime = (realMs) => realMs * GAME_TIME_PER_REAL_MS;

export const advanceClock = ({ day, minutes }, gameTime) => {
  const total = minutes + gameTime / GAME_MINUTE;
  return { day: day + Math.floor(total / DAY_MINUTES), minutes: total % DAY_MINUTES };
};

export const minutesSince = ({ minutes }, startsAt) =>
  (minutes - startsAt + DAY_MINUTES) % DAY_MINUTES;

export const timeUntil = ({ minutes }, target) =>
  (minutes < target ? target - minutes : target - minutes + DAY_MINUTES) * GAME_MINUTE;

export const timeBetween = (from, to) =>
  ((to.day - from.day) * DAY_MINUTES + to.minutes - from.minutes) * GAME_MINUTE;

export const formatTime = (minutes) =>
  `${padded(Math.floor(minutes / HOUR_MINUTES))}:${padded(Math.floor(minutes % HOUR_MINUTES))}`;

export const describeClock = ({ day, minutes }) => ({ day, time: formatTime(minutes) });

export const isSameMinute = (first, second) =>
  first.day === second.day && Math.floor(first.minutes) === Math.floor(second.minutes);
