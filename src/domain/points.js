import { VILLAGE_POINTS } from './lore/villagePoints.js';
import { WILDS_POINTS } from './lore/wildsPoints.js';
import { TILE_SIZE } from './terrain.js';

export { resolvePage } from './conditions.js';
export { PointId } from './pointIds.js';

export const POINTS = Object.freeze({ ...VILLAGE_POINTS, ...WILDS_POINTS });

const FRONT_ROW = 1.5;

export const findPoints = (regionId) =>
  Object.entries(POINTS)
    .filter(([, candidate]) => candidate.regionId === regionId)
    .map(([pointId, { label, isNotebook, column, row, width }]) => ({
      pointId,
      label,
      isNotebook,
      column,
      row,
      x: (column + width / 2) * TILE_SIZE,
      y: (row + FRONT_ROW) * TILE_SIZE,
    }));
