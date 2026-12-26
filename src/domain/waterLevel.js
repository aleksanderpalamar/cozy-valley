import { WATERING_CAN_CAPACITY, isWateringCan } from './wateringCan.js';
import { CONTAINERS, isContainer, waterIn } from './waterContainers.js';

export const WaterLevel = Object.freeze({ EMPTY: 'empty', LOW: 'low', GOOD: 'good' });

const LOW_WATER_RATIO = 0.25;

export const waterCapacityOf = (itemId) => {
  if (isWateringCan(itemId)) return WATERING_CAN_CAPACITY;
  return isContainer(itemId) ? CONTAINERS[itemId].capacity : null;
};

export const waterRatioOf = (slot) => waterIn(slot) / waterCapacityOf(slot.itemId);

export const waterLevelOf = (slot) => {
  const ratio = waterRatioOf(slot);
  if (ratio === 0) return WaterLevel.EMPTY;
  return ratio <= LOW_WATER_RATIO ? WaterLevel.LOW : WaterLevel.GOOD;
};
