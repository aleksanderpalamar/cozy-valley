import { Direction } from '../domain/direction.js';
import * as head from './parts/head.js';
import { compose, crop, dye, mirror, move, outline, overlay } from './pixelGrid.js';

export const PERSON_FRAME = Object.freeze({ width: 28, height: 34 });
export const Step = Object.freeze({ STILL: 0, LEFT: 1, RIGHT: 2 });

const INK = 'k';
const NECK_ROW = 22;
const FEET_GAP = 5;
const EYES_GAP = 6;
const SIDE_EYE_SHIFT = 7;
const SWING = Object.freeze({ [Step.STILL]: 0, [Step.LEFT]: 1, [Step.RIGHT]: -1 });

const liftOf = (step) => (step === Step.STILL ? 0 : -1);
const shift = (parts, down) => parts.map((piece) => move(piece, 0, down));

const drawFeet = ({ foot, raisedFoot }, step, stride = 0) => [
  move(step === Step.LEFT ? raisedFoot : foot, -stride),
  move(step === Step.RIGHT ? raisedFoot : foot, FEET_GAP + stride),
];

const drawArms = ([left, right], { reach, inks }, swing) => [
  move(dye(left, inks), -reach, swing),
  move(dye(right, inks), reach, -swing),
];

const drawFront = ({ front, ...person }, step, isBlinking) => {
  const eye = isBlinking ? head.SHUT_EYE : head.OPEN_EYE;
  const upper = [
    ...front.torso,
    ...drawArms(person.arms.front, person.sleeves, SWING[step]),
    ...shift([head.HEAD, ...front.face, eye, move(eye, EYES_GAP), ...front.hair], person.drop),
    ...front.over,
  ];
  return [
    ...shift(front.behind, person.drop + liftOf(step)),
    ...drawFeet(person, step),
    ...shift(upper, liftOf(step)),
  ];
};

const drawBack = ({ back, ...person }, step) => {
  const upper = [
    ...back.torso,
    ...drawArms(person.arms.back, person.sleeves, -SWING[step]),
    ...shift([head.HEAD, head.NAPE], person.drop),
    ...back.over,
    ...shift(back.hair, person.drop),
  ];
  return [...drawFeet(person, step), ...shift(upper, liftOf(step))];
};

const drawSide = ({ side, ...person }, step, isBlinking) => {
  const eye = isBlinking ? head.SHUT_EYE : head.OPEN_EYE;
  const isMoving = step !== Step.STILL;
  const upper = [
    ...side.torso,
    move(dye(person.arms.side, person.sleeves.inks), 2 * SWING[step]),
    ...shift(
      [head.HEAD_SIDE, ...side.face, move(eye, SIDE_EYE_SHIFT), ...side.hair, ...side.ear],
      person.drop,
    ),
    ...(isMoving ? side.windblown : side.over),
  ];
  return [
    ...shift(side.behind, person.drop + liftOf(step)),
    ...drawFeet(person, step, SWING[step]),
    ...shift(upper, liftOf(step)),
  ];
};

const VIEWS = Object.freeze({
  [Direction.DOWN]: drawFront,
  [Direction.UP]: drawBack,
  [Direction.RIGHT]: drawSide,
});

export const facingSide = (draw) => (person, facing, ...details) =>
  facing === Direction.LEFT
    ? mirror(draw(person, Direction.RIGHT, ...details))
    : draw(person, facing, ...details);

const wear = (grid, { hat }, facing, step) =>
  hat === null
    ? grid
    : overlay(grid, outline(compose(grid, shift(hat[facing], liftOf(step))), INK));

export const standFacing = (person, facing, step, isBlinking) => {
  const parts = shift(VIEWS[facing](person, step, isBlinking), person.baseline);
  const figure = outline(compose(PERSON_FRAME, parts), INK);
  return wear(figure, person, facing, step);
};

export const drawStanding = facingSide(standFacing);

export const bow = (figure, depth, neckRow = NECK_ROW) => {
  const { width, height } = figure;
  const top = crop(figure, { x: 0, y: 0, columns: width, rows: neckRow });
  const rest = crop(figure, { x: 0, y: neckRow, columns: width, rows: height - neckRow });
  return compose(figure, [rest, move(top, 0, depth)]);
};

const breatheFacing = (person, facing) => {
  const { drop, baseline } = person;
  return bow(standFacing(person, facing, Step.STILL, false), 1, NECK_ROW + drop + baseline);
};

export const drawBreathing = facingSide(breatheFacing);
