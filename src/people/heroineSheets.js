import { Direction } from '../domain/direction.js';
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

const composed = new Map();

export const composeSheet = (sheetId, { physique, look }) => {
  const { hairStyle, headwear } = look;
  const key = `${sheetId}/${physique}/${hairStyle}/${headwear}`;
  if (!composed.has(key)) {
    const heroine = createHeroine({ physique, hairStyle, headwear });
    composed.set(key, HEROINE_SHEETS[sheetId].draw(heroine));
  }
  return composed.get(key);
};
