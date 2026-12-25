import { Direction } from '../domain/direction.js';
import * as body from './parts/foxBody.js';
import * as head from './parts/foxHead.js';
import { compose, crop, mirror, move, outline, overlay } from './pixelGrid.js';

export const FOX_FRAME = Object.freeze({ width: 28, height: 34 });
export const Step = Object.freeze({ STILL: 0, LEFT: 1, RIGHT: 2 });

const INK = 'k';
const NECK_ROW = 22;
const FEET_GAP = 5;
const EYES_GAP = 8;
const SWING = Object.freeze({ [Step.STILL]: 0, [Step.LEFT]: 1, [Step.RIGHT]: -1 });

const liftOf = (step) => (step === Step.STILL ? 0 : -1);
const lift = (parts, step) => parts.map((piece) => move(piece, 0, liftOf(step)));

const drawFeet = (step, stride = 0) => [
  move(step === Step.LEFT ? body.RAISED_FOOT : body.FOOT, -stride),
  move(step === Step.RIGHT ? body.RAISED_FOOT : body.FOOT, FEET_GAP + stride),
];

const drawFront = (step, isBlinking) => {
  const swing = SWING[step];
  const eye = isBlinking ? head.SHUT_EYE : head.OPEN_EYE;
  return [
    ...drawFeet(step),
    ...lift(
      [
        body.SHIRT,
        body.POCKET,
        move(body.LEFT_ARM, 0, swing),
        move(body.RIGHT_ARM, 0, -swing),
        head.EARS,
        head.HEAD,
        head.FACE,
        eye,
        move(eye, EYES_GAP),
        body.SCARF,
        body.SCARF_END,
      ],
      step,
    ),
  ];
};

const drawBack = (step) => {
  const swing = SWING[step];
  return [
    ...drawFeet(step),
    ...lift(
      [
        body.SHIRT,
        move(body.LEFT_ARM_BACK, 0, -swing),
        move(body.RIGHT_ARM_BACK, 0, swing),
        move(body.TAIL_BACK, swing),
        head.EARS_BACK,
        head.HEAD,
        head.NAPE,
        body.SCARF,
      ],
      step,
    ),
  ];
};

const SIDE_EYE_SHIFT = 7;

const drawSide = (step, isBlinking) => {
  const swing = SWING[step];
  const wag = step === Step.RIGHT ? 1 : 0;
  return [
    ...lift([move(body.TAIL_SIDE, 0, wag)], step),
    ...drawFeet(step, swing),
    ...lift(
      [
        body.SHIRT,
        move(body.SIDE_ARM, 2 * swing),
        head.EARS,
        head.HEAD,
        head.FACE_SIDE,
        move(isBlinking ? head.SHUT_EYE : head.OPEN_EYE, SIDE_EYE_SHIFT),
        body.SCARF,
        step === Step.STILL ? body.SCARF_KNOT : body.BLOWN_SCARF_KNOT,
      ],
      step,
    ),
  ];
};

const VIEWS = Object.freeze({
  [Direction.DOWN]: drawFront,
  [Direction.UP]: drawBack,
  [Direction.RIGHT]: drawSide,
});

const facingSide = (draw) => (facing, ...details) =>
  facing === Direction.LEFT ? mirror(draw(Direction.RIGHT, ...details)) : draw(facing, ...details);

const wear = (grid, hat, step = Step.STILL) =>
  hat === null ? grid : overlay(grid, compose(grid, [move(hat, 0, liftOf(step))]));

const standFacing = (facing, step, isBlinking, hat) => {
  const figure = outline(compose(FOX_FRAME, VIEWS[facing](step, isBlinking)), INK);
  return wear(figure, hat, step);
};

export const drawStanding = facingSide(standFacing);

const bow = (figure, depth) => {
  const { width, height } = figure;
  const top = crop(figure, { x: 0, y: 0, columns: width, rows: NECK_ROW });
  const rest = crop(figure, { x: 0, y: NECK_ROW, columns: width, rows: height - NECK_ROW });
  return compose(figure, [rest, move(top, 0, depth)]);
};

const SIP_DEPTH = 2;

const chewingMouth = (facing, isSwallowing) => {
  if (facing === Direction.DOWN) return [isSwallowing ? move(head.MOUTH, 0, 1) : head.WIDE_MOUTH];
  return facing === Direction.RIGHT && !isSwallowing ? [head.SIDE_MOUTH] : [];
};

const PAWS = Object.freeze({
  [Direction.DOWN]: Object.freeze([body.PAWS_UP]),
  [Direction.UP]: Object.freeze([]),
  [Direction.RIGHT]: Object.freeze([body.PAWS_UP_SIDE]),
});

const careFacing = (facing, { isSipping, isLow }, hat) => {
  const depth = (isSipping ? SIP_DEPTH : 0) + (isLow ? 1 : 0);
  const figure = bow(standFacing(facing, Step.STILL, true, hat), depth);
  const details = [
    ...PAWS[facing].map((paws) => move(paws, 0, depth)),
    ...(isSipping ? [] : chewingMouth(facing, isLow)),
  ];
  return overlay(figure, compose(figure, details));
};

export const drawCaring = facingSide(careFacing);
