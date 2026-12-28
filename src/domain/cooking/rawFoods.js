import { FISH } from '../fish.js';
import { ItemId } from '../items.js';

export const ANY_FISH = Object.freeze(Object.keys(FISH));

export const ANY_MUSHROOM = Object.freeze([ItemId.GLOW_CAP, ItemId.GOLDEN_CAP]);

const NEEDS_FIRE = Object.freeze([
  ...ANY_FISH,
  ...ANY_MUSHROOM,
  ItemId.EGG,
  ItemId.PUMPKIN,
  ItemId.PINE_NUT,
]);

export const needsCooking = (itemId) => NEEDS_FIRE.includes(itemId);
