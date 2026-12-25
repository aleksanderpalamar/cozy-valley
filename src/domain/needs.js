import {
  CARE_BONUS,
  MAX_NEED,
  NEED_LEVELS,
  NEED_RATES,
  Need,
  REST_NEEDS,
} from './needsConfig.js';
import { GAME_HOUR } from './time/timeConfig.js';

export const NeedLevel = Object.freeze({ HIGH: 'high', MEDIUM: 'medium', LOW: 'low' });

const limit = (value) => Math.min(MAX_NEED, Math.max(0, value));

const mapNeeds = (needs, change) =>
  Object.fromEntries(Object.values(Need).map((need) => [need, change(needs[need], need)]));

export const createNeeds = () => mapNeeds({}, () => MAX_NEED);

export const restoreNeeds = (needs, amounts) =>
  mapNeeds(needs, (value, need) => limit(value + (amounts[need] ?? 0)));

const NO_TOLL = Object.freeze({ [Need.SATIETY]: 1, [Need.HYDRATION]: 1 });

export const drainNeeds = (needs, gameTime, toll = NO_TOLL) =>
  mapNeeds(needs, (value, need) =>
    limit(value - (NEED_RATES[need].perHour * toll[need] * gameTime) / GAME_HOUR),
  );

export const spendNeeds = (needs, effort) =>
  mapNeeds(needs, (value, need) => limit(value - NEED_RATES[need].perEffort * effort));

export const restNeeds = (needs, gameTime) => {
  const drained = drainNeeds(needs, gameTime * REST_NEEDS.pace);
  return mapNeeds(needs, (value, need) => Math.max(drained[need], Math.min(value, REST_NEEDS.floor)));
};

export const recoveryRateOf = (needs) =>
  Object.values(Need)
    .filter((need) => needs[need] >= NEED_LEVELS.comfort)
    .reduce((total, need) => total + CARE_BONUS[need], 1);

export const needLevelOf = (value) => {
  if (value >= NEED_LEVELS.comfort) return NeedLevel.HIGH;
  return value >= NEED_LEVELS.low ? NeedLevel.MEDIUM : NeedLevel.LOW;
};

export const findLowNeed = (needs) => {
  const [lowest] = Object.values(Need)
    .filter((need) => needLevelOf(needs[need]) === NeedLevel.LOW)
    .sort((first, second) => needs[first] - needs[second]);
  return lowest ?? null;
};

export const hasRecovered = (previous, needs) =>
  previous !== needs && Object.values(Need).some((need) => needs[need] > previous[need]);
