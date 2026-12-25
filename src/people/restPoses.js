import { Direction } from '../domain/direction.js';
import { Step, drawStanding } from './poses.js';
import { BLANKET, HAND_ON_BLANKET } from './parts/bedCovers.js';
import { CLOSED_EYES, DROWSY_EYES } from './parts/head.js';
import { compose, crop, move, overlay, part } from './pixelGrid.js';

export const FACE_FRAME = Object.freeze({ width: 22, height: 18 });
export const SLEEP_FRAME = Object.freeze({ width: 34, height: 60 });

const FACE_AREA = Object.freeze({ x: 3, y: 4, columns: 22, rows: 18 });
const FACE_EYES = Object.freeze([[], [DROWSY_EYES], [CLOSED_EYES]]);
const HEAD_AREA = Object.freeze({ x: 3, y: 0, columns: 23, rows: 22 });
const PILLOW = Object.freeze({ x: 3, y: 7 });
const HANDS_GAP = 12;
const CHEST = part(9, 29, ['A'.repeat(16)]);

const faceFront = (person) => drawStanding(person, Direction.DOWN, Step.STILL, false);

const withEyes = (figure, eyes) => overlay(figure, compose(figure, eyes));

export const drawFaces = (person) => {
  const figure = faceFront({ ...person, hat: null });
  return FACE_EYES.map((eyes) =>
    compose(FACE_FRAME, [
      move(crop(withEyes(figure, eyes), FACE_AREA), -FACE_AREA.x, -FACE_AREA.y),
    ]),
  );
};

export const drawSleeping = (person) => {
  const resting = crop(withEyes(faceFront(person), [CLOSED_EYES]), HEAD_AREA);
  return [0, 1].map((breath) =>
    compose(SLEEP_FRAME, [
      move(resting, PILLOW.x, PILLOW.y + breath),
      BLANKET,
      move(CHEST, 0, breath),
      HAND_ON_BLANKET,
      move(HAND_ON_BLANKET, HANDS_GAP),
    ]),
  );
};
