import { Direction } from './direction.js';
import { ExitId } from './exits.js';
import { FARM_ROWS } from './farmRows.js';
import { INTERIOR_LEGEND } from './interiorLegend.js';
import {
  CANTINA_ROWS,
  EMPORIUM_ROWS,
  FLOWER_SHOP_ROWS,
  HOME_ROWS,
  LIBRARY_ROWS,
  POST_OFFICE_ROWS,
} from './interiorRows.js';
import { NpcId } from './npcs.js';
import { Prop } from './props.js';
import { ROAD_ROWS } from './roadRows.js';
import { VILLAGE_ROWS } from './villageRows.js';
import { createWorldMap } from './worldMap.js';

export { ExitId };

export const RegionId = Object.freeze({
  FARM: 'farm',
  ROAD: 'road',
  VILLAGE: 'village',
  HOME: 'home',
  CANTINA: 'cantina',
  EMPORIUM: 'emporium',
  POST_OFFICE: 'post-office',
  LIBRARY: 'library',
  FLOWER_SHOP: 'flower-shop',
});

export const InteriorTheme = Object.freeze({
  HOME: 'home',
  CANTINA: 'cantina',
  EMPORIUM: 'emporium',
  POST_OFFICE: 'post-office',
  LIBRARY: 'library',
  FLOWER_SHOP: 'flower-shop',
});

const connection = (regionId, exitId) => Object.freeze({ regionId, exitId });

const outdoor = ({ name, rows, connections, npcIds = [], buildings = {} }) =>
  Object.freeze({
    name,
    rows,
    npcIds: Object.freeze(npcIds),
    buildings: Object.freeze(buildings),
    connections: Object.freeze(connections),
    interior: null,
  });

const indoor = (name, rows, outsideId, theme, npcIds = []) =>
  Object.freeze({
    name,
    rows,
    npcIds: Object.freeze(npcIds),
    buildings: Object.freeze({}),
    connections: Object.freeze({}),
    interior: Object.freeze({ outsideId, theme }),
  });

export const REGIONS = Object.freeze({
  [RegionId.FARM]: outdoor({
    name: 'Fazenda do Orvalho',
    rows: FARM_ROWS,
    buildings: { [Prop.HOUSE]: RegionId.HOME },
    connections: { [ExitId.EAST]: connection(RegionId.ROAD, ExitId.WEST) },
  }),
  [RegionId.ROAD]: outdoor({
    name: 'Estrada para Flora-Lume',
    rows: ROAD_ROWS,
    connections: {
      [ExitId.WEST]: connection(RegionId.FARM, ExitId.EAST),
      [ExitId.EAST]: connection(RegionId.VILLAGE, ExitId.WEST),
    },
  }),
  [RegionId.VILLAGE]: outdoor({
    name: 'Vila de Flora-Lume',
    rows: VILLAGE_ROWS,
    npcIds: [NpcId.BENTO, NpcId.TICO],
    buildings: {
      [Prop.SHOP]: RegionId.EMPORIUM,
      [Prop.ROSE_COTTAGE]: RegionId.CANTINA,
      [Prop.TEAL_COTTAGE]: RegionId.POST_OFFICE,
      [Prop.SLATE_COTTAGE]: RegionId.LIBRARY,
      [Prop.LILAC_COTTAGE]: RegionId.FLOWER_SHOP,
    },
    connections: { [ExitId.WEST]: connection(RegionId.ROAD, ExitId.EAST) },
  }),
  [RegionId.HOME]: indoor('Casa da raposinha', HOME_ROWS, RegionId.FARM, InteriorTheme.HOME),
  [RegionId.CANTINA]: indoor(
    'Cantina da Dona Amora',
    CANTINA_ROWS,
    RegionId.VILLAGE,
    InteriorTheme.CANTINA,
    [NpcId.AMORA],
  ),
  [RegionId.EMPORIUM]: indoor(
    'Empório do Bento',
    EMPORIUM_ROWS,
    RegionId.VILLAGE,
    InteriorTheme.EMPORIUM,
  ),
  [RegionId.POST_OFFICE]: indoor(
    'Correio do Tico',
    POST_OFFICE_ROWS,
    RegionId.VILLAGE,
    InteriorTheme.POST_OFFICE,
  ),
  [RegionId.LIBRARY]: indoor(
    'Biblioteca da vila',
    LIBRARY_ROWS,
    RegionId.VILLAGE,
    InteriorTheme.LIBRARY,
  ),
  [RegionId.FLOWER_SHOP]: indoor(
    'Ateliê das flores',
    FLOWER_SHOP_ROWS,
    RegionId.VILLAGE,
    InteriorTheme.FLOWER_SHOP,
  ),
});

export const createRegionMap = (regionId) => {
  const { rows, interior } = REGIONS[regionId];
  return interior ? createWorldMap(rows, INTERIOR_LEGEND) : createWorldMap(rows);
};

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
