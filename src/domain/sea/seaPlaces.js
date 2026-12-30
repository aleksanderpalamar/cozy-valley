import { Direction } from '../direction.js';
import { FEET_CENTER_OFFSET_Y, isStandable, toPixels } from '../location.js';
import { RegionId } from '../regionIds.js';
import { regionMapOf } from '../regionMaps.js';
import { TILE_SIZE } from '../terrain.js';

const { BEACH, OPEN_SEA, SEA_SHALLOWS, SEA_REEF, SEA_WRECK, SEA_BLUE, SEA_DEEP } = RegionId;

const area = (column, row, columns, rows) => Object.freeze({ column, row, columns, rows });
const at = (column, row, facing) => Object.freeze({ column, row, facing });

export const SEABEDS = Object.freeze({
  [SEA_SHALLOWS]: area(12, 32, 48, 32),
  [SEA_REEF]: area(60, 32, 56, 36),
  [SEA_WRECK]: area(64, 2, 46, 30),
  [SEA_BLUE]: area(116, 28, 58, 38),
  [SEA_DEEP]: area(120, 66, 52, 30),
});

export const SEABED_IDS = Object.freeze(Object.keys(SEABEDS));

export const MOORING = at(15, 48, Direction.RIGHT);
export const PIER = at(57, 29.8, Direction.LEFT);
export const PIER_REGION = BEACH;
export const PIER_STEPS = Object.freeze({
  BOAT: Object.freeze({ x: 57.5 * TILE_SIZE, y: 32 * TILE_SIZE }),
  WATER: Object.freeze({ x: 60 * TILE_SIZE, y: 31 * TILE_SIZE }),
});
export const PIER_LADDER = Object.freeze({ x: 18 * TILE_SIZE, y: 47 * TILE_SIZE });
export const FIRST_DIVE = at(8, 14, Direction.RIGHT);

export const isSubmerged = (regionId) => regionId in SEABEDS;
export const isAtSea = (regionId) => regionId === OPEN_SEA || isSubmerged(regionId);

const isInside = ({ column, row, columns, rows }, spot) =>
  spot.column >= column && spot.column < column + columns && spot.row >= row && spot.row < row + rows;

export const seabedBelow = (spot) =>
  SEABED_IDS.find((regionId) => isInside(SEABEDS[regionId], spot)) ?? null;

export const toSurface = (regionId, { column, row, facing }) => ({
  column: column + SEABEDS[regionId].column,
  row: row + SEABEDS[regionId].row,
  facing,
});

export const toSeabed = (regionId, { column, row, facing }) => ({
  column: column - SEABEDS[regionId].column,
  row: row - SEABEDS[regionId].row,
  facing,
});

export const feetSpotOf = (location) => {
  const { x, y } = toPixels(location);
  return { x, y: y + FEET_CENTER_OFFSET_Y };
};

export const distanceInTiles = (first, second) =>
  Math.hypot(first.column - second.column, first.row - second.row);

const listAround = ({ column, row }, reach) =>
  Array.from({ length: (2 * reach + 1) ** 2 }, (_, index) => ({
    column: column + (index % (2 * reach + 1)) - reach,
    row: row + Math.floor(index / (2 * reach + 1)) - reach,
  }));

export const findFreeSpot = (regionId, wanted, reach) => {
  const map = regionMapOf(regionId);
  if (isStandable(map, wanted)) return wanted;
  const [nearest] = listAround(wanted, reach)
    .filter((spot) => isStandable(map, spot))
    .sort((first, second) => distanceInTiles(first, wanted) - distanceInTiles(second, wanted));
  return nearest === undefined ? null : { ...nearest, facing: wanted.facing };
};
