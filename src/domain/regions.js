import { Direction } from './direction.js';
import { ExitId } from './exits.js';
import { INTERIOR_REGIONS } from './interiorRegions.js';
import { OUTDOOR_REGIONS } from './outdoorRegions.js';
import { createWorldMap } from './worldMap.js';

export { ExitId };
export { InteriorTheme, RegionId } from './regionIds.js';

export const REGIONS = Object.freeze({ ...OUTDOOR_REGIONS, ...INTERIOR_REGIONS });

export const createRegionMap = (regionId) => {
  const { rows, legend } = REGIONS[regionId];
  return createWorldMap(rows, legend);
};

export const ARRIVALS = Object.freeze({
  [ExitId.WEST]: Object.freeze({ x: 1, y: 0, facing: Direction.RIGHT }),
  [ExitId.EAST]: Object.freeze({ x: -1, y: 0, facing: Direction.LEFT }),
  [ExitId.NORTH]: Object.freeze({ x: 0, y: 1, facing: Direction.DOWN }),
  [ExitId.SOUTH]: Object.freeze({ x: 0, y: -1, facing: Direction.UP }),
});
const ARRIVAL_DISTANCE = 2;

export const resolveDestination = (regionId, exitId) =>
  REGIONS[regionId].connections[exitId] ?? null;

export const findExit = (map, { column, row }) =>
  map.exits.find((exit) => exit.column === column && exit.row === row)?.exitId ?? null;

export const resolveArrival = (map, exitId) => {
  const exit = map.exits.find((candidate) => candidate.exitId === exitId);
  if (!exit) return { ...map.spawn, facing: Direction.DOWN };

  const { x, y, facing } = ARRIVALS[exitId];
  return {
    column: exit.column + x * ARRIVAL_DISTANCE,
    row: exit.row + y * ARRIVAL_DISTANCE,
    facing,
  };
};
