import { FailureReason, failure } from './failureReason.js';
import { removeAt } from './inventory.js';
import { ItemId } from './items.js';
import { isWorthwhile, nourish } from './nourishment.js';

const food = (satiety, hydration, stamina) => Object.freeze({ satiety, hydration, stamina });

export const FOODS = Object.freeze({
  [ItemId.RADISH]: food(14, 8, 6),
  [ItemId.TURNIP]: food(20, 8, 10),
  [ItemId.PUMPKIN]: food(23, 6, 12),
  [ItemId.EGG]: food(9, 0, 5),
  [ItemId.GLOW_CAP]: food(5, 1, 3),
  [ItemId.DEW_MINNOW]: food(7, 0, 3),
  [ItemId.TIDE_SARDINE]: food(7, 0, 3),
  [ItemId.STRIPED_DASHER]: food(8, 0, 4),
  [ItemId.WHISKER_FISH]: food(11, 0, 5),
  [ItemId.MOSS_TROUT]: food(14, 0, 7),
  [ItemId.SHELL_FISH]: food(15, 0, 7),
  [ItemId.ECHO_FISH]: food(16, 0, 8),
  [ItemId.LANTERN_CARP]: food(19, 0, 10),
  [ItemId.MOON_RAY]: food(24, 0, 13),
  [ItemId.BREAD]: food(32, 0, 12),
  [ItemId.STRAWBERRY]: food(16, 14, 9),
  [ItemId.TOMATO]: food(18, 16, 9),
  [ItemId.KALE]: food(24, 10, 13),
  [ItemId.HONEY_BLOSSOM]: food(6, 8, 4),
  [ItemId.WILD_BERRY]: food(9, 9, 5),
  [ItemId.GOLDEN_CAP]: food(7, 1, 4),
  [ItemId.PINE_NUT]: food(8, 0, 5),
  [ItemId.JAM]: food(28, 8, 18),
  [ItemId.WINTER_BROTH]: food(46, 22, 24),
  [ItemId.FROST_FISH]: food(12, 0, 6),
  [ItemId.DRIZZLE_FISH]: food(9, 1, 4),
  [ItemId.SOUP]: food(28, 14, 10),
  [ItemId.FISH_STEW]: food(46, 14, 24),
  [ItemId.STUFFED_PUMPKIN]: food(52, 12, 28),
  [ItemId.MUSHROOM_PIE]: food(42, 6, 22),
  [ItemId.STRAWBERRY_SALAD]: food(22, 22, 12),
  [ItemId.TOMATO_SALAD]: food(24, 26, 12),
  [ItemId.PUMPKIN_CREAM]: food(38, 20, 20),
  [ItemId.EGG_TOAST]: food(36, 2, 16),
  [ItemId.MUFFIN]: food(20, 2, 12),
  [ItemId.HERB_TEA]: food(2, 26, 4),
  [ItemId.HONEY_TEA]: food(6, 28, 8),
  [ItemId.BERRY_JUICE]: food(8, 30, 8),
  [ItemId.PINE_TEA]: food(8, 26, 10),
  [ItemId.GRILLED_FISH]: food(36, 0, 18),
  [ItemId.BOILED_EGG]: food(24, 2, 12),
  [ItemId.SAUTEED_MUSHROOMS]: food(20, 2, 11),
  [ItemId.BOILED_PINE_NUTS]: food(22, 2, 13),
  [ItemId.ROASTED_PUMPKIN]: food(24, 6, 12),
});

const BEVERAGES = Object.freeze([
  ItemId.HERB_TEA,
  ItemId.HONEY_TEA,
  ItemId.BERRY_JUICE,
  ItemId.PINE_TEA,
]);

export const isFood = (itemId) => itemId in FOODS;

export const isBeverage = (itemId) => BEVERAGES.includes(itemId);

export const tasteFood = (state, itemId, { isServed = false } = {}) => {
  if (!isFood(itemId)) return failure(FailureReason.NOT_USABLE);
  const { gains, state: fed } = nourish(state, FOODS[itemId]);
  if (!isServed && !isWorthwhile(gains, FOODS[itemId])) return failure(FailureReason.NOT_HUNGRY);
  return { ok: true, itemId, gains, state: fed };
};

const findSlot = ({ inventory }, itemId) =>
  inventory.findIndex((slot) => slot?.itemId === itemId);

export const eat = (state, itemId, index = findSlot(state, itemId)) => {
  const taste = tasteFood(state, itemId);
  if (!taste.ok) return taste;
  const removal = removeAt(state.inventory, index, 1);
  if (!removal.ok) return removal;
  return { ...taste, state: { ...taste.state, inventory: removal.inventory } };
};
