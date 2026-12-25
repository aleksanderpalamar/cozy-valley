import { Direction } from '../domain/direction.js';
import { Headwear } from '../domain/protagonist/lookCatalog.js';
import { FACE_FRAME, SLEEP_FRAME, drawFaces, drawSleeping } from './foxFaces.js';
import { FOX_FRAME, Step, drawCaring, drawStanding } from './foxPoses.js';
import { LEAF } from './parts/foxHead.js';

export const FoxSheet = Object.freeze({
  PLAYER: 'player',
  CARE: 'care',
  REST: 'rest',
  FACES: 'faces',
});

export const FACINGS = Object.freeze([
  Direction.DOWN,
  Direction.UP,
  Direction.LEFT,
  Direction.RIGHT,
]);

const HATS = Object.freeze({ [Headwear.LEAF]: LEAF, [Headwear.NONE]: null });

const drawWalks = (hat) =>
  FACINGS.flatMap((facing) => [
    drawStanding(facing, Step.STILL, false, hat),
    drawStanding(facing, Step.LEFT, false, hat),
    drawStanding(facing, Step.RIGHT, false, hat),
    drawStanding(facing, Step.STILL, true, hat),
  ]);

const drawCares = (hat) =>
  FACINGS.flatMap((facing) =>
    [false, true].flatMap((isSipping) =>
      [false, true].map((isLow) => drawCaring(facing, { isSipping, isLow }, hat)),
    ),
  );

const sheet = (frame, columns, count, draw) => Object.freeze({ frame, columns, count, draw });

export const FOX_SHEETS = Object.freeze({
  [FoxSheet.PLAYER]: sheet(FOX_FRAME, 4, 16, drawWalks),
  [FoxSheet.CARE]: sheet(FOX_FRAME, 4, 16, drawCares),
  [FoxSheet.REST]: sheet(SLEEP_FRAME, 2, 2, drawSleeping),
  [FoxSheet.FACES]: sheet(FACE_FRAME, 3, 3, drawFaces),
});

const composed = new Map();

export const composeSheet = (sheetId, { headwear }) => {
  const key = `${sheetId}/${headwear}`;
  if (!composed.has(key)) composed.set(key, FOX_SHEETS[sheetId].draw(HATS[headwear]));
  return composed.get(key);
};
