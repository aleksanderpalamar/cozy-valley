import { ringBell } from '../../src/domain/bell.js';
import { addItems } from '../../src/domain/inventory.js';
import { ItemId } from '../../src/domain/items.js';
import { REPAIRS, isRestored, kindle, repair } from '../../src/domain/lighthouse/repairs.js';
import { restoreLighthouse } from './lighthouseScenario.js';
import { SEA_OPERATIONS } from './seaPlay.js';

export const ringWithClapper = (state) => {
  const inventory = [{ itemId: ItemId.BELL_TONGUE, quantity: 1 }, ...state.inventory.slice(1)];
  return { ...ringBell({ ...state, inventory }).state, inventory: state.inventory };
};

export const lightUp = (state) => kindle(restoreLighthouse(state)).state;

const restoreStep = (state, repairId) => {
  if (isRestored(state)) return kindle(state);
  const supplies = addItems(state.inventory, REPAIRS[repairId]);
  if (!supplies.ok) return supplies;
  const result = repair({ ...state, inventory: supplies.inventory }, repairId);
  return result.ok ? { ok: true, state: { ...result.state, inventory: state.inventory } } : result;
};

export const TURNING_POINTS = Object.freeze({
  ringBell,
  ...SEA_OPERATIONS,
  restore: (state, { any }) => restoreStep(state, any(Object.keys(REPAIRS))),
});
