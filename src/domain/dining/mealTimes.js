import { isOpenAt } from '../openingHours.js';
import { RegionId } from '../regionIds.js';
import { atTime } from '../time/timeConfig.js';

export const MealTime = Object.freeze({
  BREAKFAST: 'breakfast',
  LUNCH: 'lunch',
  SNACK: 'snack',
  DINNER: 'dinner',
});

const serving = (mealTime, hour) => Object.freeze({ mealTime, startsAt: atTime(hour) });

export const SERVINGS = Object.freeze([
  serving(MealTime.BREAKFAST, 6),
  serving(MealTime.LUNCH, 11),
  serving(MealTime.SNACK, 15),
  serving(MealTime.DINNER, 18),
]);

export const isCantinaOpen = (clock) => isOpenAt(RegionId.CANTINA, clock);

export const mealTimeOf = (clock) =>
  isCantinaOpen(clock)
    ? SERVINGS.findLast(({ startsAt }) => clock.minutes >= startsAt).mealTime
    : null;
