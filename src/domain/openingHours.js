import { RegionId } from './regionIds.js';
import { formatTime } from './time/clock.js';
import { atTime } from './time/timeConfig.js';

const hours = (opens, closes) =>
  Object.freeze({ opensAt: atTime(opens), closesAt: atTime(closes) });

export const OPENING_HOURS = Object.freeze({
  [RegionId.CANTINA]: hours(6, 22),
  [RegionId.EMPORIUM]: hours(8, 20),
  [RegionId.POST_OFFICE]: hours(7, 19),
  [RegionId.LIBRARY]: hours(9, 18.5),
  [RegionId.FLOWER_SHOP]: hours(10, 17.5),
});

export const isOpenAt = (regionId, { minutes }) => {
  const schedule = OPENING_HOURS[regionId];
  return !schedule || (minutes >= schedule.opensAt && minutes < schedule.closesAt);
};

export const describeClosure = (regionId, { minutes }) => {
  const { opensAt } = OPENING_HOURS[regionId];
  return `abre ${minutes < opensAt ? '' : 'amanhã '}às ${formatTime(opensAt)}`;
};
