import { ItemId } from './items.js';
import { Season } from './time/calendar.js';

const { SPRING, SUMMER, AUTUMN, WINTER } = Season;

export const SCARCITY_BONUS = 1.25;

export const SEED_SEASONS = Object.freeze({
  [ItemId.STRAWBERRY_SEEDS]: Object.freeze([SPRING]),
  [ItemId.TOMATO_SEEDS]: Object.freeze([SPRING, SUMMER]),
  [ItemId.PUMPKIN_SEEDS]: Object.freeze([SPRING, SUMMER, AUTUMN]),
  [ItemId.KALE_SEEDS]: Object.freeze([AUTUMN, WINTER]),
});
