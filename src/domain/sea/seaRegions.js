import { connection, outdoor } from '../describeRegion.js';
import { ExitId } from '../exits.js';
import { Ground, RegionId } from '../regionIds.js';
import { BLUE_ROWS } from './maps/blueRows.js';
import { DEEP_ROWS } from './maps/deepRows.js';
import { OPEN_SEA_ROWS } from './maps/openSeaRows.js';
import { REEF_ROWS } from './maps/reefRows.js';
import { SHALLOWS_ROWS } from './maps/shallowsRows.js';
import { WRECK_ROWS } from './maps/wreckRows.js';
import { SEABED_LEGEND, SURFACE_LEGEND } from './seaLegends.js';

const { OPEN_SEA, SEA_SHALLOWS, SEA_REEF, SEA_WRECK, SEA_BLUE, SEA_DEEP } = RegionId;
const { NORTH, SOUTH, EAST, WEST } = ExitId;

const seabed = (details) => outdoor({ ...details, legend: SEABED_LEGEND, ground: Ground.ROCK });

export const SEA_REGIONS = Object.freeze({
  [OPEN_SEA]: outdoor({
    name: 'Mar da Maré Mansa',
    rows: OPEN_SEA_ROWS,
    legend: SURFACE_LEGEND,
    connections: {},
    welcome: 'Mar da Maré Mansa: a areia fica pequena, e o barulho da água vira companhia.',
  }),
  [SEA_SHALLOWS]: seabed({
    name: 'Raso do Píer',
    rows: SHALLOWS_ROWS,
    depth: 4,
    connections: { [EAST]: connection(SEA_REEF, WEST) },
    welcome: 'Raso do Píer: o sol desce até a areia e fica brincando no chão.',
  }),
  [SEA_REEF]: seabed({
    name: 'Recife das Sete Cores',
    rows: REEF_ROWS,
    depth: 9,
    connections: {
      [WEST]: connection(SEA_SHALLOWS, EAST),
      [NORTH]: connection(SEA_WRECK, SOUTH),
      [EAST]: connection(SEA_BLUE, WEST),
    },
    welcome: 'Recife das Sete Cores: cada pedra é a casa de alguém.',
  }),
  [SEA_WRECK]: seabed({
    name: 'Jardim das Âncoras',
    rows: WRECK_ROWS,
    depth: 14,
    connections: { [SOUTH]: connection(SEA_REEF, NORTH) },
    welcome: 'Jardim das Âncoras: ferro, madeira e barro que o mar resolveu cuidar.',
  }),
  [SEA_BLUE]: seabed({
    name: 'Planície Azul',
    rows: BLUE_ROWS,
    depth: 18,
    connections: {
      [WEST]: connection(SEA_REEF, EAST),
      [SOUTH]: connection(SEA_DEEP, NORTH),
    },
    welcome: 'Planície Azul: para todo lado que se olha, há água e tempo.',
  }),
  [SEA_DEEP]: seabed({
    name: 'Vale do Lume Fundo',
    rows: DEEP_ROWS,
    depth: 32,
    isDark: true,
    connections: { [NORTH]: connection(SEA_BLUE, SOUTH) },
    welcome: 'Vale do Lume Fundo: o sol quase não chega aqui. Outras luzes, sim.',
  }),
});
