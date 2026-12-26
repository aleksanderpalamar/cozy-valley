import { issueTools } from '../../src/domain/durability.js';
import { createGameState } from '../../src/domain/gameState.js';
import { addItems } from '../../src/domain/inventory.js';
import { resolveLand } from '../../src/domain/land.js';
import { RegionId, createRegionMap } from '../../src/domain/regions.js';
import { StructureKind } from '../../src/domain/structures.js';
import { createGameStore } from '../../src/gameStore.js';
import { withPracticalLessons } from './learned.js';

export const { map: farmMap } = createRegionMap(RegionId.FARM);

export const createStockedStore = (stacks = [], changes = {}) => {
  const state = withPracticalLessons(createGameState());
  const items = stacks.map(([itemId, quantity]) => ({ itemId, quantity }));
  const { inventory } = addItems(state.inventory, items);
  return createGameStore({ ...state, ...issueTools(inventory, state.lastToolId), ...changes });
};

export const holdItem = (store, itemId) =>
  store.update({
    selectedSlot: store.state.inventory.findIndex((slot) => slot?.itemId === itemId),
  });

export const createTestLandscape = (store, regionId = RegionId.FARM) => ({
  get current() {
    return resolveLand(createRegionMap(regionId).map, regionId, store.state);
  },
});

export const shedAt = (column, row) => ({
  buildingId: 'b1',
  kind: StructureKind.SHED,
  column,
  row,
  storage: Array(24).fill(null),
  feed: 0,
});

export const withBuildings = (buildings) => ({
  homestead: { buildings, animals: [], lastId: buildings.length },
});
