import { ItemId } from '../items.js';
import { ANY_FISH, ANY_MUSHROOM } from './rawFoods.js';

const one = (itemId, quantity = 1) => Object.freeze({ itemId, quantity });

const anyOf = (choices) => Object.freeze({ choices, quantity: 1 });

const dish = (level, servings, ...ingredients) =>
  Object.freeze({ level, servings, ingredients: Object.freeze(ingredients) });

export const COOKBOOK = Object.freeze({
  [ItemId.GRILLED_FISH]: dish(1, 1, anyOf(ANY_FISH)),
  [ItemId.BOILED_EGG]: dish(1, 1, one(ItemId.EGG)),
  [ItemId.SAUTEED_MUSHROOMS]: dish(1, 1, anyOf(ANY_MUSHROOM)),
  [ItemId.BOILED_PINE_NUTS]: dish(1, 1, one(ItemId.PINE_NUT)),
  [ItemId.ROASTED_PUMPKIN]: dish(1, 3, one(ItemId.PUMPKIN)),
  [ItemId.SOUP]: dish(1, 2, one(ItemId.RADISH), one(ItemId.TURNIP)),
  [ItemId.HERB_TEA]: dish(1, 1, one(ItemId.SEA_LAVENDER)),
  [ItemId.JAM]: dish(1, 1, one(ItemId.STRAWBERRY, 2), one(ItemId.WILD_BERRY)),
  [ItemId.WINTER_BROTH]: dish(1, 1, one(ItemId.KALE), one(ItemId.TURNIP), one(ItemId.PINE_NUT, 2)),
  [ItemId.EGG_TOAST]: dish(2, 2, one(ItemId.BREAD), one(ItemId.EGG)),
  [ItemId.STRAWBERRY_SALAD]: dish(2, 2, one(ItemId.STRAWBERRY), one(ItemId.HONEY_BLOSSOM)),
  [ItemId.TOMATO_SALAD]: dish(2, 2, one(ItemId.TOMATO), one(ItemId.BREAD)),
  [ItemId.HONEY_TEA]: dish(2, 1, one(ItemId.HONEY_BLOSSOM)),
  [ItemId.BERRY_JUICE]: dish(2, 1, one(ItemId.WILD_BERRY, 2)),
  [ItemId.PINE_TEA]: dish(2, 1, one(ItemId.PINE_NUT)),
  [ItemId.FISH_STEW]: dish(3, 1, one(ItemId.WHISKER_FISH), one(ItemId.TOMATO)),
  [ItemId.PUMPKIN_CREAM]: dish(3, 3, one(ItemId.PUMPKIN), one(ItemId.GOLDEN_CAP)),
  [ItemId.MUFFIN]: dish(3, 4, one(ItemId.PUMPKIN), one(ItemId.EGG)),
  [ItemId.MUSHROOM_PIE]: dish(4, 1, one(ItemId.GLOW_CAP, 2), one(ItemId.EGG)),
  [ItemId.STUFFED_PUMPKIN]: dish(4, 2, one(ItemId.PUMPKIN), one(ItemId.EGG), one(ItemId.KALE)),
});
