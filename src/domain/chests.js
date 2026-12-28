import { findBuilding, updateBuilding } from './construction.js';
import { FURNITURE } from './home/furniture.js';
import { findPiece, updatePiece } from './home/pieces.js';
import { HOME_CHEST } from './loadConfig.js';
import { STRUCTURES } from './structures.js';

export const HOME_CHEST_ID = 'home';

export const findChest = (state, chestId) => {
  if (chestId === HOME_CHEST_ID) return { slots: state.homeChest, capacity: HOME_CHEST.capacity };
  const piece = findPiece(state.home, chestId);
  if (piece !== null) {
    return { slots: piece.storage, capacity: FURNITURE[piece.kind].storageWeight };
  }
  const building = findBuilding(state.homestead, chestId);
  if (building === null) return null;
  return { slots: building.storage, capacity: STRUCTURES[building.kind].storageWeight };
};

export const updateChest = (state, chestId, slots) => {
  if (chestId === HOME_CHEST_ID) return { ...state, homeChest: slots };
  return findPiece(state.home, chestId) === null
    ? updateBuilding(state, chestId, { storage: slots })
    : { ...state, home: updatePiece(state.home, chestId, { storage: slots }) };
};
