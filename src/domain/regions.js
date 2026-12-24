import { Direction } from './direction.js';
import { ExitId } from './exits.js';
import { FARM_ROWS } from './farmRows.js';
import { NpcId } from './npcs.js';
import { ROAD_ROWS } from './roadRows.js';
import { VILLAGE_ROWS } from './villageRows.js';

export { ExitId };

export const RegionId = Object.freeze({
  FARM: 'farm',
  ROAD: 'road',
  VILLAGE: 'village',
});

const connection = (regionId, exitId) => Object.freeze({ regionId, exitId });

export const REGIONS = Object.freeze({
  [RegionId.FARM]: Object.freeze({
    name: 'Fazenda do Orvalho',
    rows: FARM_ROWS,
    npcIds: Object.freeze([]),
    connections: Object.freeze({ [ExitId.EAST]: connection(RegionId.ROAD, ExitId.WEST) }),
  }),
  [RegionId.ROAD]: Object.freeze({
    name: 'Estrada para Flora-Lume',
    rows: ROAD_ROWS,
    npcIds: Object.freeze([]),
    connections: Object.freeze({
      [ExitId.WEST]: connection(RegionId.FARM, ExitId.EAST),
      [ExitId.EAST]: connection(RegionId.VILLAGE, ExitId.WEST),
    }),
  }),
  [RegionId.VILLAGE]: Object.freeze({
    name: 'Vila de Flora-Lume',
    rows: VILLAGE_ROWS,
    npcIds: Object.freeze(Object.values(NpcId)),
    connections: Object.freeze({ [ExitId.WEST]: connection(RegionId.ROAD, ExitId.EAST) }),
  }),
});

const ARRIVALS = Object.freeze({
  [ExitId.WEST]: Object.freeze({ inward: 1, facing: Direction.RIGHT }),
  [ExitId.EAST]: Object.freeze({ inward: -1, facing: Direction.LEFT }),
});
const ARRIVAL_DISTANCE = 2;

export const resolveDestination = (regionId, exitId) =>
  REGIONS[regionId].connections[exitId] ?? null;

export const findExit = (map, { column, row }) =>
  map.exits.find((exit) => exit.column === column && exit.row === row)?.exitId ?? null;

export const resolveArrival = (map, exitId) => {
  const exit = map.exits.find((candidate) => candidate.exitId === exitId);
  if (!exit) return { ...map.spawn, facing: Direction.DOWN };

  const { inward, facing } = ARRIVALS[exitId];
  return { column: exit.column + inward * ARRIVAL_DISTANCE, row: exit.row, facing };
};
