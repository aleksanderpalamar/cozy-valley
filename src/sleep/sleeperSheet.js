import { GLASSES, SMOKED_GLASSES } from '../people/parts/faces.js';
import {
  ACORN_HAT,
  ACORN_STEM,
  BANDANA,
  BERRIES,
  CAP,
  CAP_MUSHROOM,
  FLOWERS,
  HELMET,
  LAMP,
  RAIN_HAT,
} from '../people/parts/hats.js';
import { compose, outline, part } from '../people/pixelGrid.js';
import { SLEEP_FRAME, drawSleeping } from '../people/restPoses.js';
import { VILLAGERS, villagerPalette } from '../people/villagerSheets.js';

const OUTLINE_INK = 'k';
const BREATHS = 2;
const LEFT_BY_THE_BED = new Set([
  ACORN_HAT,
  ACORN_STEM,
  BANDANA,
  BERRIES,
  CAP,
  CAP_MUSHROOM,
  FLOWERS,
  GLASSES,
  HELMET,
  LAMP,
  RAIN_HAT,
  SMOKED_GLASSES,
]);
const SNORE = part(14, 28, ['gggg', '..g.', '.g..', 'gggg']);

const readyForBed = ({ front, ...person }) => ({
  ...person,
  drop: 0,
  front: { ...front, over: [], hair: front.hair.filter((piece) => !LEFT_BY_THE_BED.has(piece)) },
});

const NPC_IDS = Object.freeze(Object.keys(VILLAGERS));

export const SLEEPER_SHEET = Object.freeze({
  frame: SLEEP_FRAME,
  columns: BREATHS,
  count: (NPC_IDS.length + 1) * BREATHS,
});

export const SNORE_FRAME = NPC_IDS.length * BREATHS;

export const sleeperFrames = (npcId) => {
  const first = NPC_IDS.indexOf(npcId) * BREATHS;
  return Array.from({ length: BREATHS }, (_, breath) => first + breath);
};

export const drawSleeper = (npcId) => drawSleeping(readyForBed(VILLAGERS[npcId].person));

export const drawSleepers = () => [
  ...NPC_IDS.flatMap((npcId) =>
    drawSleeper(npcId).map((grid) => ({ grid, palette: villagerPalette(npcId) })),
  ),
  { grid: outline(compose(SLEEP_FRAME, [SNORE]), OUTLINE_INK), palette: villagerPalette(NPC_IDS[0]) },
];
