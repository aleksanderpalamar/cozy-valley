import { RegionId } from '../regionIds.js';
import { PointId } from '../pointIds.js';
import { findPoints } from '../points.js';
import { TILE_SIZE } from '../terrain.js';
import { sizeOf } from './furniture.js';
import { HeirloomId } from './heirlooms.js';
import { findPiece } from './pieces.js';

const FRONT_ROW = 1.5;
const KEEPERS = Object.freeze({
  [PointId.HOME_NOTEBOOK]: HeirloomId.BOOKSHELF,
  [PointId.HOME_DRESSER]: HeirloomId.DRESSER,
});

const follow = (home) => (point) => {
  const piece = findPiece(home, KEEPERS[point.pointId]);
  if (piece === null) return point;
  const { furnitureId, column, row } = piece;
  return {
    ...point,
    furnitureId,
    column,
    row,
    x: (column + sizeOf(piece).width / 2) * TILE_SIZE,
    y: (row + FRONT_ROW) * TILE_SIZE,
  };
};

export const findLivingPoints = (state, regionId) => {
  const points = findPoints(regionId);
  return regionId === RegionId.HOME ? points.map(follow(state.home)) : points;
};
