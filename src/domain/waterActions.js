import { FailureReason, failure } from './failureReason.js';
import { capacityOf, weighSlots } from './load.js';
import { isWorthwhile, nourish } from './nourishment.js';
import { CONTAINERS, isContainer, waterIn } from './waterContainers.js';
import { WATER_SOURCES } from './waterSources.js';

const quench = (state, drink) => {
  const { gains, state: refreshed } = nourish(state, drink);
  if (!isWorthwhile(gains, drink)) return failure(FailureReason.NOT_THIRSTY);
  return { ok: true, gains, state: refreshed };
};

const pour = (state, index, water) => ({
  ...state,
  inventory: state.inventory.with(index, { ...state.inventory[index], water }),
});

export const drinkFrom = (state, sourceId) => quench(state, WATER_SOURCES[sourceId].drink);

export const sipAt = (state, index) => {
  const slot = state.inventory[index];
  if (waterIn(slot) === 0) return failure(FailureReason.CONTAINER_EMPTY);
  const { serving } = CONTAINERS[slot.itemId];
  const drink = quench(state, serving);
  if (!drink.ok) return drink;
  return { ...drink, itemId: slot.itemId, state: pour(drink.state, index, waterIn(slot) - 1) };
};

const hasRoom = (slot) =>
  slot !== null && isContainer(slot.itemId) && waterIn(slot) < CONTAINERS[slot.itemId].capacity;

const findFillable = ({ inventory, selectedSlot }) =>
  hasRoom(inventory[selectedSlot] ?? null) ? selectedSlot : inventory.findIndex(hasRoom);

export const fillContainer = (state) => {
  const { inventory } = state;
  if (!inventory.some((slot) => slot && isContainer(slot.itemId))) {
    return failure(FailureReason.NO_CONTAINER);
  }
  const index = findFillable(state);
  if (index < 0) return failure(FailureReason.CONTAINER_FULL);

  const slot = inventory[index];
  const { capacity, servingWeight } = CONTAINERS[slot.itemId];
  const bearable = Math.floor((capacityOf(state) - weighSlots(inventory)) / servingWeight);
  const amount = Math.min(capacity - waterIn(slot), bearable);
  if (amount <= 0) return failure(FailureReason.TOO_HEAVY);
  const water = waterIn(slot) + amount;
  return { ok: true, itemId: slot.itemId, amount, water, capacity, state: pour(state, index, water) };
};
