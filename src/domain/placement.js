import { FailureReason, failure } from './failureReason.js';
import { listEntrances } from './entrances.js';
import { isGatheredProp } from './exploration.js';
import { resolveLand } from './land.js';
import { PROPERTY_ID, isDecoration, isOnProperty } from './property.js';
import { flood } from './reach.js';
import { STRUCTURES, coveredTiles, doorstepTiles } from './structures.js';
import { Terrain } from './terrain.js';
import { includesTile, isSameTile, tileKey } from './tiles.js';

const withoutBuilding = (state, buildingId) => ({
  ...state,
  homestead: {
    ...state.homestead,
    buildings: state.homestead.buildings.filter((other) => other.buildingId !== buildingId),
  },
});

const isInTheWay = (state, tile) => (prop) =>
  isSameTile(prop, tile) && !isDecoration(prop) && !isGatheredProp(state, PROPERTY_ID, prop);

const isFreeTile = (state, land, tile) =>
  !land.solid[tile.row][tile.column] &&
  !land.props.some(isInTheWay(state, tile)) &&
  !includesTile(state.homestead.buildings.flatMap(coveredTiles), tile);

export const keepsAccess = (map, state, next, { entrances, required }) => {
  const reachable = flood(resolveLand(map, PROPERTY_ID, next).solid, map.exits[0]);
  const wasReachable = flood(resolveLand(map, PROPERTY_ID, state).solid, map.exits[0]);
  const isKept = (tile) => reachable.has(tileKey(tile)) || !wasReachable.has(tileKey(tile));
  return required.every((tile) => reachable.has(tileKey(tile))) && entrances.every(isKept);
};

const withBuilding = (state, building) => ({
  ...state,
  homestead: { ...state.homestead, buildings: [...state.homestead.buildings, building] },
});

export const findTileProblem = (state, land, tiles, playerTiles) => {
  if (!tiles.every((tile) => isOnProperty(PROPERTY_ID, tile))) return FailureReason.OUTSIDE_PROPERTY;
  if (tiles.some((tile) => includesTile(playerTiles, tile))) return FailureReason.ON_PLAYER;
  if (tiles.some((tile) => state.plots.has(tileKey(tile)))) return FailureReason.ON_CROP;
  if (tiles.some(({ column, row }) => land.terrain[row][column] === Terrain.PATH)) {
    return FailureReason.ON_PATH;
  }
  return tiles.every((tile) => isFreeTile(state, land, tile)) ? null : FailureReason.OCCUPIED;
};

export const checkPlacement = (
  currentState,
  { map, kind, column, row, playerTiles, buildingId = null },
) => {
  const state = withoutBuilding(currentState, buildingId);
  const candidate = { kind, column, row };
  const tiles = coveredTiles(candidate);
  const doorsteps = doorstepTiles(candidate);
  const land = resolveLand(map, PROPERTY_ID, state);
  const problem = findTileProblem(state, land, tiles, playerTiles);
  if (problem !== null) return failure(problem);

  const entrances = listEntrances(map, state.homestead.buildings);
  if (STRUCTURES[kind].isSolid && tiles.some((tile) => includesTile(entrances, tile))) {
    return failure(FailureReason.BLOCKS_ENTRANCE);
  }
  if (doorsteps.some((tile) => land.solid[tile.row]?.[tile.column] ?? true)) {
    return failure(FailureReason.NO_DOORSTEP);
  }
  const access = { entrances, required: [...doorsteps, ...playerTiles] };
  return keepsAccess(map, state, withBuilding(state, candidate), access)
    ? { ok: true }
    : failure(FailureReason.CLOSES_PATH);
};
