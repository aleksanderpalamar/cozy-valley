import { ANY_FISH, ANY_MUSHROOM } from './cooking/rawFoods.js';
import { ItemId } from './items.js';

const DAY = 24;
const SOON_RATIO = 0.25;

const lasting = (days, itemIds) => itemIds.map((itemId) => [itemId, days * DAY]);

export const SHELF_HOURS = Object.freeze(
  Object.fromEntries([
    ...lasting(2, ANY_FISH),
    ...lasting(3, [
      ...ANY_MUSHROOM,
      ItemId.STRAWBERRY,
      ItemId.WILD_BERRY,
      ItemId.HONEY_BLOSSOM,
      ItemId.GRILLED_FISH,
      ItemId.BOILED_EGG,
      ItemId.SAUTEED_MUSHROOMS,
      ItemId.SOUP,
      ItemId.FISH_STEW,
      ItemId.STUFFED_PUMPKIN,
      ItemId.MUSHROOM_PIE,
      ItemId.STRAWBERRY_SALAD,
      ItemId.TOMATO_SALAD,
      ItemId.PUMPKIN_CREAM,
      ItemId.EGG_TOAST,
      ItemId.HERB_TEA,
      ItemId.HONEY_TEA,
      ItemId.BERRY_JUICE,
      ItemId.PINE_TEA,
    ]),
    ...lasting(4, [
      ItemId.TOMATO,
      ItemId.KALE,
      ItemId.BREAD,
      ItemId.MUFFIN,
      ItemId.ROASTED_PUMPKIN,
      ItemId.BOILED_PINE_NUTS,
      ItemId.WINTER_BROTH,
    ]),
    ...lasting(5, [ItemId.EGG]),
    ...lasting(7, [ItemId.RADISH, ItemId.TURNIP]),
    ...lasting(14, [ItemId.PUMPKIN, ItemId.PINE_NUT]),
  ]),
);

export const isPerishable = (itemId) => Object.hasOwn(SHELF_HOURS, itemId);

export const ageOf = (slot) => slot?.age ?? 0;

export const withAge = ({ age: _, ...slot }, age) => (age > 0 ? { ...slot, age } : slot);

export const blendAges = (first, second) => {
  const total = first.quantity + second.quantity;
  const hours = ageOf(first) * first.quantity + ageOf(second) * second.quantity;
  return Math.round(hours / total);
};

export const hoursLeft = (slot) =>
  slot !== null && isPerishable(slot.itemId) ? SHELF_HOURS[slot.itemId] - ageOf(slot) : null;

export const isSpoilingSoon = (slot) => {
  const left = hoursLeft(slot);
  return left !== null && left <= SHELF_HOURS[slot.itemId] * SOON_RATIO;
};

const ageSlot = (slot, hours) => {
  const left = hoursLeft(slot);
  if (left === null) return slot;
  return left > hours
    ? withAge(slot, ageOf(slot) + hours)
    : { itemId: ItemId.SPOILED_FOOD, quantity: slot.quantity };
};

export const ageFood = (inventory, hours) =>
  hours <= 0 || inventory.every((slot) => hoursLeft(slot) === null)
    ? inventory
    : inventory.map((slot) => ageSlot(slot, hours));
