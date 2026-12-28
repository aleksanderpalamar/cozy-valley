import { Direction } from '../../src/domain/direction.js';
import { issueTools } from '../../src/domain/durability.js';
import { createGameState } from '../../src/domain/gameState.js';
import { createHome } from '../../src/domain/home/heirlooms.js';
import { livingMapOf } from '../../src/domain/home/homeMap.js';
import { placePiece } from '../../src/domain/home/arrange.js';
import { RESIDENCES } from '../../src/domain/home/residences.js';
import { addItems, createInventory } from '../../src/domain/inventory.js';
import { ItemId } from '../../src/domain/items.js';
import { withPracticalLessons } from './learned.js';

const FIRST_HOME = Object.freeze({ home: createHome() });
export const GROVE = Object.freeze(['4,9', '5,8']);

export const mapAsItStarts = (regionId) => livingMapOf(FIRST_HOME, regionId);

export const withBag = (stacks, changes = {}) => {
  const state = withPracticalLessons(createGameState());
  const items = stacks.map(([itemId, quantity]) => ({ itemId, quantity }));
  const { inventory } = addItems(createInventory(24, []), items);
  return { ...state, ...issueTools(inventory, state.lastToolId), ...changes };
};

export const withHome = (state, changes) => ({ ...state, home: { ...state.home, ...changes } });

export const put = (state, kind, column, row, facing = Direction.DOWN) =>
  placePiece(state, { kind, column, row, facing, playerTiles: [] });

export const withClearedGrove = (state) => ({
  ...state,
  land: { cleared: Object.fromEntries(GROVE.map((key) => [`farm:${key}`, null])) },
});

export const readyToExpand = (level) => {
  const { coins, materials } = RESIDENCES[level + 1].cost;
  const state = withBag([[ItemId.HAMMER, 1], ...materials.map(({ itemId, quantity }) => [itemId, quantity])]);
  const rich = { ...state, economy: { ...state.economy, balance: coins } };
  return withClearedGrove(withHome(rich, { level }));
};
