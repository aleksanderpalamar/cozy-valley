import { ItemId } from '../items.js';
import { hasLearned } from '../library/learning.js';
import { LessonId } from '../library/libraryIds.js';
import { Prop } from '../props.js';
import { GAME_HOUR } from '../time/timeConfig.js';

const GAME_DAY = 24 * GAME_HOUR;
const FOREVER = null;

export const DEEP_RENEWAL_MS = GAME_DAY;

const items = (itemId, quantity) => Object.freeze({ itemId, quantity });

const deposit = ({ strikes, yields, renewalMs, lessonId = null }) =>
  Object.freeze({ tool: ItemId.PICKAXE, strikes, yields: Object.freeze(yields), renewalMs, lessonId });

const vein = (lessonId, strikes, days, ...yields) =>
  deposit({ strikes, yields, renewalMs: days * GAME_DAY, lessonId });

const { MINERALS, CRYSTALS, METAL_VEINS } = LessonId;

export const DEPOSITS = Object.freeze({
  [Prop.IRON_VEIN]: vein(MINERALS, 5, 2, items(ItemId.IRON_ORE, 2)),
  [Prop.QUARTZ_VEIN]: vein(MINERALS, 4, 2, items(ItemId.QUARTZ, 2)),
  [Prop.ROSE_QUARTZ_VEIN]: vein(CRYSTALS, 5, 3, items(ItemId.ROSE_QUARTZ, 1)),
  [Prop.AMETHYST_VEIN]: vein(CRYSTALS, 6, 4, items(ItemId.AMETHYST, 1)),
  [Prop.TOURMALINE_VEIN]: vein(CRYSTALS, 7, 5, items(ItemId.TOURMALINE, 1)),
  [Prop.SILVER_VEIN]: vein(METAL_VEINS, 7, 5, items(ItemId.SILVER_ORE, 1)),
  [Prop.GOLD_VEIN]: vein(METAL_VEINS, 8, 8, items(ItemId.GOLD_ORE, 1)),
  [Prop.TOPAZ_VEIN]: vein(CRYSTALS, 9, 9, items(ItemId.IMPERIAL_TOPAZ, 1)),
  [Prop.RUBBLE]: deposit({ strikes: 5, yields: [], renewalMs: FOREVER }),
});

export const isIdentified = (state, type) => {
  const lessonId = DEPOSITS[type]?.lessonId ?? null;
  return lessonId === null || hasLearned(state, lessonId);
};
