import { hoursLeft, isPerishable } from '../domain/shelfLife.js';

const DAY = 24;

const count = (amount, one, many) => `${amount} ${amount === 1 ? one : many}`;

const describeTime = (hours) =>
  hours < DAY ? count(hours, 'hora', 'horas') : count(Math.floor(hours / DAY), 'dia', 'dias');

export const describeFreshness = (slot, { isStored = false } = {}) => {
  if (!slot || !isPerishable(slot.itemId)) return null;
  return isStored ? 'conservado no baú' : `dura mais ${describeTime(hoursLeft(slot))}`;
};
