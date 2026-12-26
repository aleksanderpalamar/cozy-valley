import { FailureReason, failure } from './failureReason.js';
import { listEntrances } from './entrances.js';
import { isGatheredProp } from './exploration.js';
import { resolveLand } from './land.js';
import { PROPERTY_ID, isDecoration, isOnProperty } from './property.js';
import { STRUCTURES, coveredTiles, doorstepTiles } from './structures.js';
import { Terrain } from './terrain.js';
import { isSameTile, tileKey } from './tiles.js';

const includesTile = (tiles, wanted) => tiles.some((tile) => isSameTile(tile, wanted));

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

const flood = (solid, start) => {
  const visited = new Set();
  const pending = [start];
  while (pending.length > 0) {
    const { column, row } = pending.pop();
    const key = tileKey({ column, row });
    if ((solid[row]?.[column] ?? true) || visited.has(key)) continue;
    visited.add(key);
    pending.push(
      { column: column + 1, row },
      { column: column - 1, row },
      { column, row: row + 1 },
      { column, row: row - 1 },
    );
  }
  return visited;
};

const keepsAccess = (map, state, candidate, { entrances, required }) => {
  const buildings = [...state.homestead.buildings, candidate];
  const next = { ...state, homestead: { ...state.homestead, buildings } };
  const reachable = flood(resolveLand(map, PROPERTY_ID, next).solid, map.exits[0]);
  const wasReachable = flood(resolveLand(map, PROPERTY_ID, state).solid, map.exits[0]);
  const isKept = (tile) => reachable.has(tileKey(tile)) || !wasReachable.has(tileKey(tile));
  return required.every((tile) => reachable.has(tileKey(tile))) && entrances.every(isKept);
};

const findTileProblem = (state, land, tiles, playerTiles) => {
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
  return keepsAccess(map, state, candidate, access)
    ? { ok: true }
    : failure(FailureReason.CLOSES_PATH);
};
