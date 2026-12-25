import { FailureReason, failure } from './failureReason.js';
import { addItems } from './inventory.js';
import { ITEM_WEIGHTS } from './itemWeights.js';
import { BAG_CAPACITIES, FULL_LOAD, HEAVY_LOAD, LOAD_STRAIN } from './loadConfig.js';
import { readRamp } from './ramp.js';
import { weighWater } from './waterContainers.js';

export const LoadLevel = Object.freeze({
  LIGHT: 'light',
  HEAVY: 'heavy',
  FULL: 'full',
  OVER: 'over',
});

export const weighStack = (slot) =>
  slot ? ITEM_WEIGHTS[slot.itemId] * slot.quantity + weighWater(slot) : 0;

export const weighSlots = (slots) => slots.reduce((total, slot) => total + weighStack(slot), 0);

export const capacityOf = ({ bagLevel = 0 }) => BAG_CAPACITIES[bagLevel];

export const loadRatioOf = (state) => weighSlots(state.inventory) / capacityOf(state);

const resolveLevel = (ratio) => {
  if (ratio > 1) return LoadLevel.OVER;
  if (ratio >= FULL_LOAD) return LoadLevel.FULL;
  return ratio > HEAVY_LOAD ? LoadLevel.HEAVY : LoadLevel.LIGHT;
};

export const describeLoad = (slots, capacity) => {
  const weight = weighSlots(slots);
  return { weight, capacity, level: resolveLevel(weight / capacity) };
};

export const loadStrainOf = (state) => readRamp(LOAD_STRAIN, loadRatioOf(state));

export const pickUp = (state, items, base = state.inventory) => {
  const addition = addItems(base, items);
  if (!addition.ok) return addition;
  const weight = weighSlots(addition.inventory);
  const isBearable = weight <= capacityOf(state) || weight <= weighSlots(state.inventory);
  return isBearable ? addition : failure(FailureReason.TOO_HEAVY);
};
