import { earnCoins } from './commerce.js';
import { hasIngredients } from './crafting.js';
import { Direction } from './direction.js';
import { FailureReason, failure } from './failureReason.js';
import { createInventory, removeItems } from './inventory.js';
import { ItemId } from './items.js';
import { checkStructureLesson } from './library/learning.js';
import { pickUp } from './load.js';
import { checkPlacement } from './placement.js';
import { selectedItemOf } from './selection.js';
import { STRUCTURES, coveredTiles, doorstepTiles } from './structures.js';
import { isSameTile } from './tiles.js';
import { withWear } from './toolUse.js';
import { isTended, tendTiles } from './wilds.js';

export { checkPlacement };

export const resolveAnchor = (kind, front, facing) => {
  const { width, depth } = STRUCTURES[kind];
  const centered = front.column - Math.floor(width / 2);
  const middle = front.row + Math.floor(depth / 2);
  switch (facing) {
    case Direction.UP:
      return { column: centered, row: front.row };
    case Direction.DOWN:
      return { column: centered, row: front.row + depth - 1 };
    case Direction.LEFT:
      return { column: front.column - width + 1, row: middle };
    default:
      return { column: front.column, row: middle };
  }
};

export const findBuilding = ({ buildings }, buildingId) =>
  buildings.find((building) => building.buildingId === buildingId) ?? null;

export const findBuildingAt = ({ buildings }, target) =>
  buildings.find((building) => coveredTiles(building).some((tile) => isSameTile(tile, target))) ??
  null;

export const countBuildings = ({ buildings }, kind) =>
  buildings.filter((building) => building.kind === kind).length;

const HAMMER = Object.freeze({ itemId: ItemId.HAMMER, quantity: 1 });

const findHammerSlot = (state) =>
  selectedItemOf(state) === HAMMER.itemId
    ? state.selectedSlot
    : state.inventory.findIndex((slot) => slot?.itemId === HAMMER.itemId);

export const listRequirements = (kind) => [HAMMER, ...STRUCTURES[kind].materials];

export const checkCosts = (state, kind) => {
  if (!Object.hasOwn(STRUCTURES, kind)) return failure(FailureReason.NOT_USABLE);
  const lesson = checkStructureLesson(state, kind);
  if (!lesson.ok) return lesson;
  const { materials, coins, limit } = STRUCTURES[kind];
  if (countBuildings(state.homestead, kind) >= limit) return failure(FailureReason.LIMIT_REACHED);
  if (findHammerSlot(state) < 0) return failure(FailureReason.NEEDS_HAMMER);
  if (!hasIngredients(state, materials)) return failure(FailureReason.MISSING_INGREDIENTS);
  if (state.economy.balance < coins) return failure(FailureReason.NOT_ENOUGH_COINS);
  return { ok: true };
};

const withBuildings = (state, buildings, changes = {}) => ({
  ...state,
  ...changes,
  homestead: { ...state.homestead, ...changes.homestead, buildings },
});

export const build = (state, { map, kind, column, row, playerTiles }) => {
  const costs = checkCosts(state, kind);
  if (!costs.ok) return costs;
  const placement = checkPlacement(state, { map, kind, column, row, playerTiles });
  if (!placement.ok) return placement;

  const { materials, coins, storageSlots } = STRUCTURES[kind];
  const removal = removeItems(state.inventory, materials);
  if (!removal.ok) return removal;
  const lastId = state.homestead.lastId + 1;
  const building = {
    buildingId: `b${lastId}`,
    kind,
    column,
    row,
    storage: createInventory(storageSlots),
    feed: 0,
  };
  const built = withBuildings(state, [...state.homestead.buildings, building], {
    inventory: removal.inventory,
    economy: earnCoins(state.economy, -coins),
    homestead: { lastId },
  });
  return withWear({ ok: true, building, state: built }, findHammerSlot(state));
};

export const updateBuilding = (state, buildingId, changes) =>
  withBuildings(
    state,
    state.homestead.buildings.map((building) =>
      building.buildingId === buildingId ? { ...building, ...changes } : building,
    ),
  );

const vacate = (state, building) => ({
  ...state,
  wilds: tendTiles(state, [
    ...coveredTiles(building),
    ...doorstepTiles(building).filter((tile) => isTended(state, tile)),
  ]),
});

export const moveBuilding = (state, { map, buildingId, column, row, playerTiles }) => {
  const building = findBuilding(state.homestead, buildingId);
  if (building === null) return failure(FailureReason.NOT_USABLE);
  const { kind } = building;
  const placement = checkPlacement(state, { map, kind, column, row, playerTiles, buildingId });
  if (!placement.ok) return placement;
  return {
    ok: true,
    building: { ...building, column, row },
    state: updateBuilding(vacate(state, building), buildingId, { column, row }),
  };
};

const isOccupied = ({ animals }, { buildingId, storage, feed }) =>
  feed > 0 ||
  storage.some((slot) => slot !== null) ||
  animals.some(({ homeId }) => homeId === buildingId);

export const dismantle = (state, buildingId) => {
  const building = findBuilding(state.homestead, buildingId);
  if (building === null) return failure(FailureReason.NOT_USABLE);
  if (isOccupied(state.homestead, building)) return failure(FailureReason.NOT_EMPTY);

  const { materials } = STRUCTURES[building.kind];
  const addition = pickUp(state, materials);
  if (!addition.ok) return addition;
  const buildings = state.homestead.buildings.filter((other) => other !== building);
  return {
    ok: true,
    building,
    yields: materials,
    state: withBuildings(vacate(state, building), buildings, { inventory: addition.inventory }),
  };
};
