import { FailureReason, failure } from '../failureReason.js';
import { addItem } from '../inventory.js';
import { changeEdition, editionOf } from './editions.js';
import { openFestival } from './festivalClock.js';
import { FESTIVALS } from './festivals.js';

export const takeKeepsake = (state) => {
  const current = openFestival(state);
  if (current === null) return failure(FailureReason.NOTHING_READY);
  if (editionOf(state, current).hasKeepsake) return failure(FailureReason.ALREADY_OWNED);
  const { gift } = FESTIVALS[current.festivalId];
  const packed = addItem(state.inventory, gift.itemId, gift.quantity);
  if (!packed.ok) return packed;
  return {
    ok: true,
    gift,
    state: changeEdition({ ...state, inventory: packed.inventory }, current, { hasKeepsake: true }),
  };
};
