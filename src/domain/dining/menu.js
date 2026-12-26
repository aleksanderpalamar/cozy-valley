import { FailureReason } from '../failureReason.js';
import { seasonOf } from '../time/calendar.js';
import { DAILY_DISCOUNT, DAILY_ROTATION, DISHES, findDish, isSeasonal } from './dishes.js';
import { isCantinaOpen, mealTimeOf } from './mealTimes.js';

export const dishOfTheDay = ({ day }) => DAILY_ROTATION[(day - 1) % DAILY_ROTATION.length];

export const priceOf = ({ clock }, itemId) => {
  const { price } = DISHES[itemId];
  return itemId === dishOfTheDay(clock) ? Math.round(price * DAILY_DISCOUNT) : price;
};

export const findServingIssue = (state, itemId) => {
  const { clock } = state;
  const dish = findDish(itemId);
  if (dish === null) return FailureReason.NOT_FOR_SALE;
  if (!isCantinaOpen(clock)) return FailureReason.CANTINA_CLOSED;
  if (!dish.seasons.includes(seasonOf(state))) return FailureReason.SERVED_IN_SEASON;
  const isOnTime = itemId === dishOfTheDay(clock) || dish.times.includes(mealTimeOf(clock));
  return isOnTime ? null : FailureReason.SERVED_LATER;
};

export const isServed = (state, itemId) => findServingIssue(state, itemId) === null;

export const listMenu = (state) =>
  Object.entries(DISHES).map(([itemId, dish]) => ({
    itemId,
    course: dish.course,
    price: priceOf(state, itemId),
    isSeasonal: isSeasonal(dish),
    isDishOfTheDay: itemId === dishOfTheDay(state.clock),
    isServed: isServed(state, itemId),
  }));
