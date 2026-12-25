import { Direction } from '../domain/direction.js';
import { Step, drawStanding } from './foxPoses.js';
import { BLANKET, PAW_ON_BLANKET } from './parts/bedCovers.js';
import { CLOSED_EYES, DROWSY_EYES, PORTRAIT } from './parts/foxHead.js';
import { compose, crop, move, overlay, part } from './pixelGrid.js';

export const FACE_FRAME = Object.freeze({ width: 22, height: 18 });
export const SLEEP_FRAME = Object.freeze({ width: 34, height: 60 });

const FACE_OFFSET = Object.freeze({ x: -3, y: -6 });
const FACE_EYES = Object.freeze([[], [DROWSY_EYES], [CLOSED_EYES]]);
const HEAD_AREA = Object.freeze({ x: 4, y: 0, columns: 20, rows: 22 });
const PILLOW = Object.freeze({ x: 3, y: 7 });
const PAWS_GAP = 12;
const CHEST = part(9, 29, ['A'.repeat(16)]);

export const drawFaces = () =>
  FACE_EYES.map((eyes) =>
    compose(FACE_FRAME, [PORTRAIT, ...eyes.map((pair) => move(pair, FACE_OFFSET.x, FACE_OFFSET.y))]),
  );

export const drawSleeping = (hat) => {
  const standing = drawStanding(Direction.DOWN, Step.STILL, false, hat);
  const asleep = overlay(standing, compose(standing, [CLOSED_EYES]));
  const resting = crop(asleep, HEAD_AREA);
  return [0, 1].map((breath) =>
    compose(SLEEP_FRAME, [
      move(resting, PILLOW.x, PILLOW.y + breath),
      BLANKET,
      move(CHEST, 0, breath),
      PAW_ON_BLANKET,
      move(PAW_ON_BLANKET, PAWS_GAP),
    ]),
  );
};
