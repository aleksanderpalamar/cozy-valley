import { FailureReason, failure } from './failureReason.js';
import { removeItem } from './inventory.js';
import { ItemId } from './items.js';
import { restoreStamina } from './stamina.js';
import { MAX_STAMINA } from './staminaConfig.js';

export const FOODS = Object.freeze({
  [ItemId.RADISH]: 6,
  [ItemId.TURNIP]: 10,
  [ItemId.PUMPKIN]: 24,
  [ItemId.EGG]: 9,
  [ItemId.GLOW_CAP]: 5,
  [ItemId.DEW_MINNOW]: 6,
  [ItemId.TIDE_SARDINE]: 6,
  [ItemId.STRIPED_DASHER]: 7,
  [ItemId.WHISKER_FISH]: 10,
  [ItemId.MOSS_TROUT]: 13,
  [ItemId.SHELL_FISH]: 14,
  [ItemId.ECHO_FISH]: 16,
  [ItemId.LANTERN_CARP]: 20,
  [ItemId.MOON_RAY]: 26,
});

export const isFood = (itemId) => itemId in FOODS;

export const isFullyRested = ({ stamina }) => Math.round(stamina) >= MAX_STAMINA;

export const eat = (state, itemId) => {
  if (!isFood(itemId)) return failure(FailureReason.NOT_USABLE);
  if (isFullyRested(state)) return failure(FailureReason.NOT_HUNGRY);
  const removal = removeItem(state.inventory, itemId, 1);
  if (!removal.ok) return removal;
  const stamina = restoreStamina(state.stamina, FOODS[itemId]);
  return {
    ok: true,
    itemId,
    gained: Math.round(stamina) - Math.round(state.stamina),
    state: { ...state, inventory: removal.inventory, stamina },
  };
};
