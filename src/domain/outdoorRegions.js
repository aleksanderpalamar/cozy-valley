import { BEACH_ROWS } from './beachRows.js';
import { BEACH_LEGEND, CAVE_LEGEND, RUINS_LEGEND } from './biomeLegends.js';
import { CAVE_ROWS } from './caveRows.js';
import { ExitId } from './exits.js';
import { FARM_ROWS } from './farmRows.js';
import { LEGEND } from './mapLegend.js';
import { Prop } from './props.js';
import { Ground, RegionId } from './regionIds.js';
import { ROAD_ROWS } from './roadRows.js';
import { RUINS_ROWS } from './ruinsRows.js';
import { VILLAGE_ROWS } from './villageRows.js';

const connection = (regionId, exitId) => Object.freeze({ regionId, exitId });

const longWay = (regionId, exitId, journey) => Object.freeze({ regionId, exitId, journey });

const outdoor = ({
  name,
  rows,
  connections,
  legend = LEGEND,
  buildings = {},
  welcome = '',
  ground = Ground.GRASS,
  isDark = false,
}) =>
  Object.freeze({
    name,
    rows,
    legend,
    welcome,
    ground,
    isDark,
    buildings: Object.freeze(buildings),
    connections: Object.freeze(connections),
    interior: null,
  });

export const OUTDOOR_REGIONS = Object.freeze({
  [RegionId.FARM]: outdoor({
    name: 'Fazenda do Orvalho',
    rows: FARM_ROWS,
    buildings: {
      [Prop.HOUSE]: RegionId.HOME,
      [Prop.SHED]: RegionId.SHED,
      [Prop.COOP]: RegionId.COOP,
    },
    connections: { [ExitId.EAST]: connection(RegionId.ROAD, ExitId.WEST) },
  }),
  [RegionId.ROAD]: outdoor({
    name: 'Estrada para Flora-Lume',
    rows: ROAD_ROWS,
    connections: {
      [ExitId.WEST]: connection(RegionId.FARM, ExitId.EAST),
      [ExitId.EAST]: connection(RegionId.VILLAGE, ExitId.WEST),
      [ExitId.NORTH]: longWay(
        RegionId.RUINS,
        ExitId.SOUTH,
        'A trilha sobe devagar, e a mata vai ficando quieta…',
      ),
    },
  }),
  [RegionId.VILLAGE]: outdoor({
    name: 'Vila de Flora-Lume',
    rows: VILLAGE_ROWS,
    buildings: {
      [Prop.SHOP]: RegionId.EMPORIUM,
      [Prop.ROSE_COTTAGE]: RegionId.CANTINA,
      [Prop.TEAL_COTTAGE]: RegionId.POST_OFFICE,
      [Prop.SLATE_COTTAGE]: RegionId.LIBRARY,
      [Prop.LILAC_COTTAGE]: RegionId.FLOWER_SHOP,
    },
    connections: {
      [ExitId.WEST]: connection(RegionId.ROAD, ExitId.EAST),
      [ExitId.EAST]: longWay(
        RegionId.BEACH,
        ExitId.WEST,
        'O caminho desce, e o vento começa a cheirar a sal…',
      ),
    },
  }),
  [RegionId.RUINS]: outdoor({
    name: 'Ruínas de Alto-Lume',
    rows: RUINS_ROWS,
    legend: RUINS_LEGEND,
    welcome: 'Ruínas de Alto-Lume: colunas caídas, musgo e um silêncio de quem espera.',
    connections: {
      [ExitId.SOUTH]: longWay(
        RegionId.ROAD,
        ExitId.NORTH,
        'A trilha desce entre as árvores, de volta à estrada…',
      ),
      [ExitId.NORTH]: longWay(
        RegionId.CAVE,
        ExitId.SOUTH,
        'Um degrau, outro degrau… e o ar fica fresco como orvalho.',
      ),
    },
  }),
  [RegionId.CAVE]: outdoor({
    name: 'Gruta dos Ecos',
    rows: CAVE_ROWS,
    legend: CAVE_LEGEND,
    ground: Ground.ROCK,
    isDark: true,
    welcome: 'Gruta dos Ecos: os cristais respiram uma luz azul, bem devagar.',
    connections: {
      [ExitId.SOUTH]: longWay(
        RegionId.RUINS,
        ExitId.NORTH,
        'A luz do dia aparece no alto da escada…',
      ),
      [ExitId.EAST]: longWay(
        RegionId.BEACH,
        ExitId.NORTH,
        'O túnel faz uma curva longa, e os ecos viram ondas…',
      ),
    },
  }),
  [RegionId.BEACH]: outdoor({
    name: 'Praia da Maré Mansa',
    rows: BEACH_ROWS,
    legend: BEACH_LEGEND,
    welcome: 'Praia da Maré Mansa: sal no focinho, areia nas patas e um farol listrado.',
    connections: {
      [ExitId.WEST]: longWay(
        RegionId.VILLAGE,
        ExitId.EAST,
        'O barulho do mar vai ficando para trás…',
      ),
      [ExitId.NORTH]: longWay(
        RegionId.CAVE,
        ExitId.EAST,
        'O túnel engole o som das ondas, uma por uma…',
      ),
    },
  }),
});
