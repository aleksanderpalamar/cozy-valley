import { BEACH_ROWS } from './beachRows.js';
import { BEACH_LEGEND, CAVE_LEGEND, CEMETERY_LEGEND, FOREST_LEGEND, RUINS_LEGEND } from './biomeLegends.js';
import { CAVE_DESCENT, DEEP_CAVE_REGIONS } from './cave/caveRegions.js';
import { CAVE_ROWS } from './caveRows.js';
import { CEMETERY_ROWS } from './cemeteryRows.js';
import { connection, longWay, outdoor } from './describeRegion.js';
import { ExitId } from './exits.js';
import { FARM_ROWS } from './farmRows.js';
import { FOREST_ROWS } from './forest/forestRows.js';
import { Prop } from './props.js';
import { Ground, RegionId } from './regionIds.js';
import { ROAD_ROWS } from './roadRows.js';
import { RUINS_ROWS } from './ruinsRows.js';
import { SEA_REGIONS } from './sea/seaRegions.js';
import { VILLAGE_ROWS } from './villageRows.js';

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
      [ExitId.NORTH]: longWay(
        RegionId.CEMETERY,
        ExitId.SOUTH,
        'A ladeira sobe entre as árvores, e a vila vai falando mais baixo…',
      ),
    },
  }),
  [RegionId.CEMETERY]: outdoor({
    name: 'Alto da Saudade',
    rows: CEMETERY_ROWS,
    legend: CEMETERY_LEGEND,
    welcome: 'Alto da Saudade, o antigo cemitério da vila: nomes na pedra, flores no chão e tempo de sobra.',
    connections: {
      [ExitId.SOUTH]: longWay(
        RegionId.VILLAGE,
        ExitId.NORTH,
        'A ladeira desce, e o barulho da fonte volta aos poucos…',
      ),
    },
  }),
  [RegionId.RUINS]: outdoor({
    name: 'Ruínas de Alto-Lume',
    rows: RUINS_ROWS,
    legend: RUINS_LEGEND,
    welcome: 'Ruínas de Alto-Lume: colunas caídas, musgo e um silêncio de quem espera.',
    buildings: { [Prop.TENT]: RegionId.RUINS_TENT },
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
      [ExitId.WEST]: longWay(
        RegionId.FOREST,
        ExitId.EAST,
        'As colunas ficam para trás. O caminho entra na sombra, e o chão começa a estalar baixinho…',
      ),
    },
  }),
  [RegionId.FOREST]: outdoor({
    name: 'Mata dos Pousos',
    rows: FOREST_ROWS,
    legend: FOREST_LEGEND,
    welcome: 'Mata dos Pousos: pinheiros altos, água por perto e pedras que sabem o caminho.',
    connections: {
      [ExitId.EAST]: longWay(
        RegionId.RUINS,
        ExitId.WEST,
        'A sombra vai clareando, folha por folha, até aparecer a primeira coluna…',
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
    buildings: { [Prop.TENT]: RegionId.CAVE_TENT },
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
      ...CAVE_DESCENT,
    },
  }),
  ...DEEP_CAVE_REGIONS,
  ...SEA_REGIONS,
  [RegionId.BEACH]: outdoor({
    name: 'Praia da Maré Mansa',
    rows: BEACH_ROWS,
    legend: BEACH_LEGEND,
    buildings: { [Prop.LIGHTHOUSE]: RegionId.LIGHTHOUSE },
    welcome: 'Praia da Maré Mansa: sal no rosto, areia nos pés e um farol listrado.',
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
