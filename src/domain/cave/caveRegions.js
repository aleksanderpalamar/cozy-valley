import { longWay, outdoor } from '../describeRegion.js';
import { ExitId } from '../exits.js';
import { Ground, RegionId } from '../regionIds.js';
import { DEEP_CAVE_LEGEND } from './caveLegend.js';
import { ANCIENT_ROWS } from './rows/ancientRows.js';
import { CRYSTAL_HALL_ROWS } from './rows/crystalHallRows.js';
import { DEPTHS_ROWS } from './rows/depthsRows.js';
import { GALLERIES_ROWS } from './rows/galleriesRows.js';

const level = (details) =>
  outdoor({ ...details, legend: DEEP_CAVE_LEGEND, ground: Ground.ROCK, isDark: true });

const up = (regionId, journey) => ({ [ExitId.SOUTH]: longWay(regionId, ExitId.NORTH, journey) });
const down = (regionId, journey) => ({ [ExitId.NORTH]: longWay(regionId, ExitId.SOUTH, journey) });
const across = (regionId, journey) => ({ [ExitId.EAST]: longWay(regionId, ExitId.EAST, journey) });

export const CAVE_DESCENT = Object.freeze(
  down(RegionId.CAVE_GALLERIES, 'Degraus gastos no meio descem devagar, e o eco desce junto…'),
);

export const DEEP_CAVE_REGIONS = Object.freeze({
  [RegionId.CAVE_GALLERIES]: level({
    name: 'Galerias Rochosas',
    rows: GALLERIES_ROWS,
    welcome: 'Galerias Rochosas: madeira velha segura o teto, e um vento fino passa sem dizer de onde vem.',
    connections: {
      ...up(RegionId.CAVE, 'O azul dos cristais aparece lá em cima, degrau por degrau…'),
      ...down(RegionId.CAVE_CRYSTALS, 'A pedra fica lisa, e um brilho lilás sobe ao seu encontro…'),
      ...across(RegionId.CAVE_DEPTHS, 'A passagem estreita dá voltas e voltas, sempre um pouco mais fundo…'),
    },
  }),
  [RegionId.CAVE_CRYSTALS]: level({
    name: 'Salão dos Cristais',
    rows: CRYSTAL_HALL_ROWS,
    welcome: 'Salão dos Cristais: um lago parado guarda o teto inteiro, de cabeça para baixo.',
    connections: {
      ...up(RegionId.CAVE_GALLERIES, 'O lilás fica para trás, e volta o cheiro de madeira velha…'),
      ...down(RegionId.CAVE_DEPTHS, 'O ar fica úmido. Em algum lugar, muita água conversa baixinho…'),
    },
  }),
  [RegionId.CAVE_DEPTHS]: level({
    name: 'Cavernas Profundas',
    rows: DEPTHS_ROWS,
    welcome: 'Cavernas Profundas: a água desenhou tudo aqui, uma gota de cada vez.',
    connections: {
      ...up(RegionId.CAVE_CRYSTALS, 'Um brilho lilás aparece no alto da subida…'),
      ...down(RegionId.CAVE_ANCIENT, 'Os degraus mudam: estes foram cortados por alguém com paciência…'),
      ...across(RegionId.CAVE_GALLERIES, 'A passagem estreita sobe em voltas, e o vento fino volta a aparecer…'),
    },
  }),
  [RegionId.CAVE_ANCIENT]: level({
    name: 'Galerias Antigas',
    rows: ANCIENT_ROWS,
    welcome: 'Galerias Antigas: paredes retas, chão liso e um silêncio que parece arrumado.',
    connections: up(RegionId.CAVE_DEPTHS, 'O barulho da água volta, primeiro longe, depois por todo lado…'),
  }),
});
