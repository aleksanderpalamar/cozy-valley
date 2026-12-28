import { STRUCTURE_CATALOG } from '../building/structureCatalog.js';
import {
  build,
  checkCosts,
  checkPlacement,
  findBuilding,
  findBuildingAt,
  listRequirements,
  moveBuilding,
} from '../domain/construction.js';
import { describeIngredients } from '../domain/crafting.js';
import { plotKey } from '../domain/plots.js';
import { PROPERTY_AREA } from '../domain/property.js';
import { withEffort } from '../domain/stamina.js';
import { Effort } from '../domain/staminaConfig.js';
import { STRUCTURES, coveredTiles, doorstepTiles } from '../domain/structures.js';

const effortOf = (kind) => (STRUCTURES[kind].interiorId === null ? Effort.ASSEMBLE : Effort.RAISE);

const toItem = ({ buildingId, kind, column, row }) => ({ id: buildingId, kind, column, row });

export const createStructureYard = ({ store, map, player }) => {
  const placementOf = ({ id, kind, column, row }) => ({
    map,
    kind,
    buildingId: id ?? undefined,
    column,
    row,
    playerTiles: player.tiles,
  });

  return {
    title: 'Reorganizar a fazenda',
    isIndoors: false,
    area: PROPERTY_AREA,
    isEditable: () => true,
    createItem: ({ kind }) => ({ id: null, kind, column: 0, row: 0 }),
    findItem(id) {
      const building = findBuilding(store.state.homestead, id);
      return building && toItem(building);
    },
    findAt(tile) {
      const building = findBuildingAt(store.state.homestead, tile);
      return building && toItem(building);
    },
    isTaken: (land, tile) =>
      land.solid[tile.row][tile.column] ||
      store.state.plots.has(plotKey(tile)) ||
      findBuildingAt(store.state.homestead, tile) !== null,
    sizeOf: ({ kind }) => STRUCTURES[kind],
    tilesOf: coveredTiles,
    doorstepsOf: doorstepTiles,
    nameOf: ({ kind }) => STRUCTURE_CATALOG[kind].name,
    costOf: ({ id, kind }) =>
      id === null ? { ingredients: describeIngredients(store.state, listRequirements(kind)), coins: STRUCTURES[kind].coins } : null,
    checkLifting: () => ({ ok: true }),
    check(item) {
      const costs = item.id === null ? checkCosts(store.state, item.kind) : { ok: true };
      return costs.ok ? checkPlacement(store.state, placementOf(item)) : costs;
    },
    settle: (item) =>
      item.id === null
        ? withEffort(store.state, build(store.state, placementOf(item)), effortOf(item.kind))
        : moveBuilding(store.state, placementOf(item)),
    canRepeat: ({ id, kind }) =>
      id === null &&
      STRUCTURES[kind].interiorId === null &&
      STRUCTURES[kind].storageSlots === 0 &&
      checkCosts(store.state, kind).ok,
    canTurn: () => false,
    turnNote: () => '',
    canStow: () => false,
  };
};
