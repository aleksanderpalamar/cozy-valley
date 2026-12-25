import { findBuilding, updateBuilding } from './construction.js';
import { HOME_CHEST } from './loadConfig.js';
import { STRUCTURES } from './structures.js';

export const HOME_CHEST_ID = 'home';

export const findChest = (state, chestId) => {
  if (chestId === HOME_CHEST_ID) return { slots: state.homeChest, capacity: HOME_CHEST.capacity };
  const building = findBuilding(state.homestead, chestId);
  if (building === null) return null;
  return { slots: building.storage, capacity: STRUCTURES[building.kind].storageWeight };
};

export const updateChest = (state, chestId, slots) =>
  chestId === HOME_CHEST_ID
    ? { ...state, homeChest: slots }
    : updateBuilding(state, chestId, { storage: slots });
