import { RegionId } from '../regionIds.js';
import { PointId } from '../pointIds.js';
import { findPoints } from '../points.js';
import { TILE_SIZE } from '../terrain.js';
import { frontTilesOf } from './front.js';
import { HeirloomId } from './heirlooms.js';
import { findPiece } from './pieces.js';

const averageOf = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;
const centerOf = (places) => (averageOf(places) + 0.5) * TILE_SIZE;

const KEEPERS = Object.freeze({
  [PointId.HOME_NOTEBOOK]: HeirloomId.BOOKSHELF,
  [PointId.HOME_DRESSER]: HeirloomId.DRESSER,
});

const follow = (home) => (point) => {
  const piece = findPiece(home, KEEPERS[point.pointId]);
  if (piece === null) return point;
  const { furnitureId, column, row } = piece;
  const front = frontTilesOf(piece);
  return {
    ...point,
    furnitureId,
    column,
    row,
    x: centerOf(front.map((tile) => tile.column)),
    y: centerOf(front.map((tile) => tile.row)),
  };
};

export const findLivingPoints = (state, regionId) => {
  const points = findPoints(regionId);
  return regionId === RegionId.HOME ? points.map(follow(state.home)) : points;
};
