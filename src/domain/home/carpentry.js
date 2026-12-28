import { findHammerSlot } from '../construction.js';
import { makeProduct, hasIngredients } from '../crafting.js';
import { FailureReason, failure } from '../failureReason.js';
import { checkFurnitureLesson } from '../library/learning.js';
import { withEffort } from '../stamina.js';
import { Effort } from '../staminaConfig.js';
import { withWear } from '../toolUse.js';
import { FURNITURE, isFurnitureItem } from './furniture.js';

export const checkFurnitureCosts = (state, kind) => {
  if (!isFurnitureItem(kind)) return failure(FailureReason.NOT_USABLE);
  const lesson = checkFurnitureLesson(state, kind);
  if (!lesson.ok) return lesson;
  if (findHammerSlot(state) < 0) return failure(FailureReason.NEEDS_HAMMER);
  return hasIngredients(state, FURNITURE[kind].materials)
    ? { ok: true }
    : failure(FailureReason.MISSING_INGREDIENTS);
};

export const makeFurniture = (state, kind) => {
  const costs = checkFurnitureCosts(state, kind);
  if (!costs.ok) return costs;
  const hammerId = state.inventory[findHammerSlot(state)].toolId;
  const product = { itemId: kind, quantity: 1 };
  const made = makeProduct(state, { ingredients: FURNITURE[kind].materials, product });
  if (!made.ok) return made;
  const hammerSlot = made.state.inventory.findIndex((slot) => slot?.toolId === hammerId);
  return withEffort(state, withWear(made, hammerSlot), Effort.ASSEMBLE);
};
