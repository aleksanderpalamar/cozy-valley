import { FailureReason, failure } from './failureReason.js';
import { removeItem } from './inventory.js';
import { ItemId } from './items.js';
import { isWorthwhile, nourish } from './nourishment.js';

const food = (satiety, hydration, stamina) => Object.freeze({ satiety, hydration, stamina });

export const FOODS = Object.freeze({
  [ItemId.RADISH]: food(14, 8, 6),
  [ItemId.TURNIP]: food(20, 8, 10),
  [ItemId.PUMPKIN]: food(45, 12, 24),
  [ItemId.EGG]: food(18, 0, 9),
  [ItemId.GLOW_CAP]: food(10, 2, 5),
  [ItemId.DEW_MINNOW]: food(14, 0, 6),
  [ItemId.TIDE_SARDINE]: food(14, 0, 6),
  [ItemId.STRIPED_DASHER]: food(16, 0, 7),
  [ItemId.WHISKER_FISH]: food(22, 0, 10),
  [ItemId.MOSS_TROUT]: food(28, 0, 13),
  [ItemId.SHELL_FISH]: food(30, 0, 14),
  [ItemId.ECHO_FISH]: food(32, 0, 16),
  [ItemId.LANTERN_CARP]: food(38, 0, 20),
  [ItemId.MOON_RAY]: food(48, 0, 26),
  [ItemId.BREAD]: food(32, 0, 12),
  [ItemId.STRAWBERRY]: food(16, 14, 9),
  [ItemId.TOMATO]: food(18, 16, 9),
  [ItemId.KALE]: food(24, 10, 13),
  [ItemId.HONEY_BLOSSOM]: food(6, 8, 4),
  [ItemId.WILD_BERRY]: food(9, 9, 5),
  [ItemId.GOLDEN_CAP]: food(14, 2, 8),
  [ItemId.PINE_NUT]: food(16, 0, 10),
  [ItemId.JAM]: food(28, 8, 18),
  [ItemId.WINTER_BROTH]: food(46, 22, 24),
  [ItemId.FROST_FISH]: food(24, 0, 11),
  [ItemId.DRIZZLE_FISH]: food(18, 2, 8),
});

export const isFood = (itemId) => itemId in FOODS;

export const eat = (state, itemId) => {
  if (!isFood(itemId)) return failure(FailureReason.NOT_USABLE);
  const { gains, state: fed } = nourish(state, FOODS[itemId]);
  if (!isWorthwhile(gains, FOODS[itemId])) return failure(FailureReason.NOT_HUNGRY);
  const removal = removeItem(state.inventory, itemId, 1);
  if (!removal.ok) return removal;
  return { ok: true, itemId, gains, state: { ...fed, inventory: removal.inventory } };
};
