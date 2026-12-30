import { ItemId } from '../items.js';

export const DIVING_GEAR = Object.freeze([
  ItemId.DIVING_MASK,
  ItemId.DIVING_SUIT,
  ItemId.FINS,
  ItemId.AIR_TANK,
  ItemId.SEA_LANTERN,
]);

export const isDivingGear = (itemId) => DIVING_GEAR.includes(itemId);
