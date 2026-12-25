import { CROPS, LAST_STAGE, seasonPaceOf } from './crops.js';
import { advanceClock, timeBetween } from './time/clock.js';
import { YEAR_DAYS, dateOf } from './time/calendar.js';

export const growingTimeOf = (cropId) => CROPS[cropId].stageMs * LAST_STAGE;

const startOfNextDay = ({ day }) => ({ day: day + 1, minutes: 0 });

export const estimateHarvest = ({ calendar, clock }, cropId) => {
  let remaining = growingTimeOf(cropId);
  let cursor = clock;
  while (cursor.day <= clock.day + YEAR_DAYS) {
    const pace = seasonPaceOf(cropId, dateOf(calendar, cursor.day).season);
    const nextDay = startOfNextDay(cursor);
    const growth = timeBetween(cursor, nextDay) * pace;
    if (growth >= remaining) return advanceClock(cursor, remaining / pace);
    remaining -= growth;
    cursor = nextDay;
  }
  return null;
};
