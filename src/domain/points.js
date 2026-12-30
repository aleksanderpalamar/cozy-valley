import { MEMORY_POINTS } from './lore/cemetery/memoryPoints.js';
import { FOREST_POINTS } from './lore/forest/forestPoints.js';
import { FOREST_SEATS } from './lore/forest/forestSeats.js';
import { DEPTH_POINTS } from './lore/depthPoints.js';
import { LEGACY_POINTS } from './lore/legacyPoints.js';
import { LIGHTHOUSE_POINTS } from './lore/lighthousePoints.js';
import { RESTING_PLACES } from './lore/restingPlaces.js';
import { VILLAGE_POINTS } from './lore/villagePoints.js';
import { WILDS_POINTS } from './lore/wildsPoints.js';
import { SEA_POINTS } from './lore/sea/seaPoints.js';
import { TILE_SIZE } from './terrain.js';

export { resolvePage } from './conditions.js';
export { PointId } from './pointIds.js';

export const POINTS = Object.freeze({
  ...VILLAGE_POINTS,
  ...WILDS_POINTS,
  ...LEGACY_POINTS,
  ...RESTING_PLACES,
  ...DEPTH_POINTS,
  ...MEMORY_POINTS,
  ...LIGHTHOUSE_POINTS,
  ...FOREST_POINTS,
  ...FOREST_SEATS,
  ...SEA_POINTS,
});

const FRONT_ROW = 1.5;

export const findPoints = (regionId) =>
  Object.entries(POINTS)
    .filter(([, candidate]) => candidate.regionId === regionId)
    .map(([pointId, { label, lingering, column, row, width }]) => ({
      pointId,
      label,
      isRestful: lingering !== null,
      column,
      row,
      x: (column + width / 2) * TILE_SIZE,
      y: (row + FRONT_ROW) * TILE_SIZE,
    }));
