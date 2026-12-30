import { createGameState } from '../../src/domain/gameState.js';
import { addItem } from '../../src/domain/inventory.js';
import { ItemId } from '../../src/domain/items.js';
import { learn } from '../../src/domain/library/learning.js';
import { LessonId } from '../../src/domain/library/libraryIds.js';
import { DIVING_GEAR } from '../../src/domain/sea/gearItems.js';

const { DIVING_BASICS, DIVING_GEAR: GEAR_LESSON } = LessonId;

export const carrying = (state, ...itemIds) =>
  itemIds.reduce((current, itemId) => ({ ...current, inventory: addItem(current.inventory, itemId, 1).inventory }), state);

export const freeDiver = (state = createGameState()) => learn(state, DIVING_BASICS);

export const maskedDiver = () => carrying(freeDiver(), ItemId.DIVING_MASK);

export const fullDiver = () => carrying(learn(freeDiver(), GEAR_LESSON), ...DIVING_GEAR);

export const placedAt = (state, regionId, column, row, sea = {}) => ({
  ...state,
  sea: { ...state.sea, ...sea },
  location: { regionId, column, row, facing: 'down' },
});
