import { Direction } from '../domain/direction.js';
import { Headwear, LookPart } from '../domain/protagonist/lookCatalog.js';
import { createHeroine } from './heroine.js';
import { FACE_FRAME, SLEEP_FRAME, drawFaces, drawSleeping } from './restPoses.js';
import { Stance, drawCaring, drawWorking } from './actionPoses.js';
import { PERSON_FRAME, Step, drawStanding } from './poses.js';

export const HeroineSheet = Object.freeze({
  PLAYER: 'player',
  CARE: 'care',
  WORK: 'work',
  REST: 'rest',
  FACES: 'faces',
});

export const FACINGS = Object.freeze([
  Direction.DOWN,
  Direction.UP,
  Direction.LEFT,
  Direction.RIGHT,
]);

const drawWalks = (heroine) =>
  FACINGS.flatMap((facing) => [
    drawStanding(heroine, facing, Step.STILL, false),
    drawStanding(heroine, facing, Step.LEFT, false),
    drawStanding(heroine, facing, Step.RIGHT, false),
    drawStanding(heroine, facing, Step.STILL, true),
  ]);

const drawCares = (heroine) =>
  FACINGS.flatMap((facing) =>
    [false, true].flatMap((isSipping) =>
      [false, true].map((isLow) => drawCaring(heroine, facing, { isSipping, isLow })),
    ),
  );

const drawWorks = (heroine) =>
  FACINGS.flatMap((facing) => [
    drawWorking(heroine, facing, Stance.RAISE),
    drawWorking(heroine, facing, Stance.STRIKE),
    drawWorking(heroine, facing, Stance.HOLD),
    drawWorking(heroine, facing, Stance.HOLD, true),
  ]);

const sheet = (frame, columns, count, draw) => Object.freeze({ frame, columns, count, draw });

export const HEROINE_SHEETS = Object.freeze({
  [HeroineSheet.PLAYER]: sheet(PERSON_FRAME, 4, 16, drawWalks),
  [HeroineSheet.CARE]: sheet(PERSON_FRAME, 4, 16, drawCares),
  [HeroineSheet.WORK]: sheet(PERSON_FRAME, 4, 16, drawWorks),
  [HeroineSheet.REST]: sheet(SLEEP_FRAME, 2, 2, drawSleeping),
  [HeroineSheet.FACES]: sheet(FACE_FRAME, 3, 3, drawFaces),
});

const BAREHEADED = Object.freeze([HeroineSheet.REST, HeroineSheet.FACES]);
const SHAPE_PARTS = Object.freeze([
  LookPart.HAIR_STYLE,
  LookPart.FACIAL_HAIR,
  LookPart.HEADWEAR,
  LookPart.NECKWEAR,
]);

const composed = new Map();

export const composeSheet = (sheetId, { physique, look }) => {
  const worn = BAREHEADED.includes(sheetId) ? { ...look, headwear: Headwear.NONE } : look;
  const key = [sheetId, physique, ...SHAPE_PARTS.map((part) => worn[part])].join('/');
  if (!composed.has(key)) {
    composed.set(key, HEROINE_SHEETS[sheetId].draw(createHeroine({ physique, look: worn })));
  }
  return composed.get(key);
};
