import { createGameState } from '../../src/domain/gameState.js';
import { addItems } from '../../src/domain/inventory.js';
import { RepairId } from '../../src/domain/lighthouse/repairIds.js';
import { REPAIRS } from '../../src/domain/lighthouse/repairs.js';

export const supplied = (repairIds = Object.values(RepairId), { missing = null } = {}) => {
  const state = createGameState();
  const items = repairIds
    .flatMap((repairId) => REPAIRS[repairId])
    .filter(({ itemId }) => itemId !== missing);
  return { ...state, inventory: addItems(state.inventory, items).inventory };
};

export const restoreLighthouse = (state, repaired = Object.values(RepairId)) => ({
  ...state,
  lighthouse: { repaired },
});
