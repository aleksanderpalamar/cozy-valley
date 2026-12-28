import { DISHES } from '../domain/dining/dishes.js';
import { MealTime, SERVINGS, mealTimeOf } from '../domain/dining/mealTimes.js';
import { priceOf } from '../domain/dining/menu.js';
import { FailureReason } from '../domain/failureReason.js';
import { describeClosure } from '../domain/openingHours.js';
import { RegionId } from '../domain/regionIds.js';
import { formatTime } from '../domain/time/clock.js';
import { inSeason } from '../domain/time/calendar.js';
import { FAILURE_MESSAGES, describeShortage } from '../failureMessages.js';

export const VALUE_NAMES = Object.freeze({
  satiety: 'Saciedade',
  hydration: 'Hidratação',
  stamina: 'Energia',
});

const SERVING_NAMES = Object.freeze({
  [MealTime.BREAKFAST]: 'Café da manhã',
  [MealTime.LUNCH]: 'Almoço',
  [MealTime.SNACK]: 'Lanche da tarde',
  [MealTime.DINNER]: 'Jantar',
});

const AT_SERVING = Object.freeze({
  [MealTime.BREAKFAST]: 'no café da manhã',
  [MealTime.LUNCH]: 'no almoço',
  [MealTime.SNACK]: 'no lanche',
  [MealTime.DINNER]: 'no jantar',
});

const FIXED_SPACE = '\u00a0';

const joinWords = (words) => words.join(' e ');

export const nameServing = (clock) => SERVING_NAMES[mealTimeOf(clock)];

export const describeValues = (nourishment) =>
  Object.entries(VALUE_NAMES)
    .filter(([kind]) => nourishment[kind] > 0)
    .map(([kind, name]) => `${name}${FIXED_SPACE}+${nourishment[kind]}`)
    .join(`${FIXED_SPACE}· `);

const describeTimes = ({ times }) => {
  const { startsAt } = SERVINGS.find(({ mealTime }) => mealTime === times[0]);
  return `Servido ${joinWords(times.map((time) => AT_SERVING[time]))}, a partir das ${formatTime(startsAt)}.`;
};

export const describeRefusal = (state, itemId, reason) => {
  switch (reason) {
    case FailureReason.CANTINA_CLOSED:
      return `Cozinha fechada: ${describeClosure(RegionId.CANTINA, state.clock)}.`;
    case FailureReason.SERVED_IN_SEASON:
      return `Volta ${joinWords(DISHES[itemId].seasons.map(inSeason))}.`;
    case FailureReason.SERVED_LATER:
      return describeTimes(DISHES[itemId]);
    case FailureReason.NOT_ENOUGH_COINS:
      return describeShortage(priceOf(state, itemId) - state.economy.balance);
    case FailureReason.NOT_HUNGRY:
      return 'Agora faria pouca diferença. Que tal mais tarde?';
    default:
      return FAILURE_MESSAGES[reason];
  }
};

export const explainRefusal = (state, itemId, reason) => {
  const refusal = describeRefusal(state, itemId, reason);
  return reason === FailureReason.NOT_ENOUGH_COINS
    ? `${FAILURE_MESSAGES[reason]} ${refusal}`
    : refusal;
};
