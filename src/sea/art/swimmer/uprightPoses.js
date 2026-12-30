import { Direction } from '../../../domain/direction.js';
import { move } from '../../../people/pixelGrid.js';
import { TANKS } from '../gearParts.js';
import { MIDDLE, SIDES, TURN } from './swimFrame.js';
import { drawHead } from './swimHead.js';
import { bare, body, lapAround, soakBelow, stack } from './swimLayers.js';
import { armOf, lanternAt, legOf } from './swimParts.js';

export const FLOAT_STEPS = 6;

const PERSON_MIDDLE = 14;
const DOWNWARD = Object.freeze([0, 1]);
const SHOULDER_ROW = 24;
const HIP_ROW = 29;
const HOVER_Y = 5;
const TREAD_Y = 4;
const LEAP_Y = 5;
const BLINK_STEP = 5;
const LIFTS = Object.freeze([0, 0, 1, 1, 1, 0]);

const isAcross = (facing) => facing === Direction.RIGHT;
const phaseOf = (step) => (step / FLOAT_STEPS) * TURN;

const VIEW_OF = Object.freeze({ [Direction.DOWN]: 'front', [Direction.UP]: 'back', [Direction.RIGHT]: 'side' });

const shouldersOf = (facing, y) =>
  isAcross(facing)
    ? [[MIDDLE + 1, SHOULDER_ROW + y], [MIDDLE - 1, SHOULDER_ROW + 1 + y]]
    : SIDES.map((side) => [MIDDLE - 0.5 + 5 * side, SHOULDER_ROW + y]);

const hipsOf = (facing, y) =>
  isAcross(facing)
    ? [[MIDDLE + 1, HIP_ROW + y], [MIDDLE - 2, HIP_ROW + y]]
    : SIDES.map((side) => [MIDDLE - 0.5 + 2.5 * side, HIP_ROW + y]);

const drawUpright = (person, kit, facing, { y, arms, legs, isBlinking = false }) => {
  const { near, far } = kit.inks;
  const x = MIDDLE - PERSON_MIDDLE;
  const shoulders = shouldersOf(facing, y);
  const hips = hipsOf(facing, y);
  const inksAt = (index) => (isAcross(facing) && index === 0 ? far : near);
  const isBackView = facing === Direction.UP;
  const limbs = arms.map((arm, index) => armOf(inksAt(index), shoulders[index], arm));
  const drawnLegs = legs.map(([knee, ankle], index) => {
    const [hipX, hipY] = hips[index];
    const joints = [[hipX, hipY], [hipX + knee[0], hipY + knee[1]], [hipX + ankle[0], hipY + ankle[1]]];
    return legOf(kit, inksAt(index), joints, DOWNWARD, 4);
  });
  const torso = kit.dress(person[VIEW_OF[facing]].torso).map((piece) => move(piece, x, y));
  const tank = kit.hasTank && facing !== Direction.DOWN ? [move(TANKS[facing], x, y)] : [];
  const [, hand] = arms[1];
  const lantern = lanternAt(kit, [shoulders[1][0] + hand[0], shoulders[1][1] + hand[1]]);
  const farLimb = isAcross(facing) ? body(limbs[0]) : bare();
  const nearLimbs = isAcross(facing) ? limbs.slice(1) : limbs;
  return stack(
    farLimb,
    body(drawnLegs[0]),
    body(drawnLegs[1]),
    isBackView ? body(nearLimbs) : bare(),
    body(torso),
    bare(tank),
    bare(drawHead(person, facing, kit, { x, y }, { isBlinking })),
    isBackView ? bare() : body(nearLimbs),
    bare(lantern),
  );
};

const scull = (facing, step) => {
  const [wave, lift] = [Math.sin(phaseOf(step)), Math.cos(phaseOf(step))];
  if (isAcross(facing)) {
    return [
      [[5, 3], [10 + wave * 2, 2 - lift * 2]],
      [[4, 5], [9 - wave * 3, 5 + lift * 2]],
    ];
  }
  return SIDES.map((side) => [[side * 5, 3], [side * (10 + wave * 2), 2 - lift * 2]]);
};

const pedal = (facing, step) =>
  SIDES.map((side, index) => {
    const phase = phaseOf(step) + index * Math.PI;
    const [swing, bend] = [Math.sin(phase), Math.max(0, Math.cos(phase))];
    if (isAcross(facing)) return [[swing * 2 + 1, 4], [swing * 4 - bend * 2, 9 - bend * 2]];
    return [[side * (1 + bend), 4], [side * (1 + bend * 2), 9 - bend * 3]];
  });

export const hover = (person, kit, facing, step) =>
  drawUpright(person, kit, facing, {
    y: HOVER_Y - LIFTS[step],
    arms: scull(facing, step),
    legs: pedal(facing, step),
    isBlinking: step === BLINK_STEP,
  });

export const tread = (person, kit, facing, step) => {
  const figure = drawUpright(person, kit, facing, {
    y: TREAD_Y + LIFTS[step],
    arms: scull(facing, step),
    legs: pedal(facing, step),
    isBlinking: step === BLINK_STEP,
  });
  return lapAround(soakBelow(figure), step);
};

const RAISED = Object.freeze({
  across: [[[4, -5], [6, -12]], [[3, -5], [8, -11]]],
  facing: SIDES.map((side) => [[side * 5, -4], [side * 8, -11]]),
});
const SWUNG = Object.freeze({
  across: [[[-3, 4], [-7, 7]], [[-4, 4], [-8, 6]]],
  facing: SIDES.map((side) => [[side * 4, 4], [side * 7, 8]]),
});
const LEAPS = Object.freeze([
  { drop: 2, arms: SWUNG, legs: [[[3, 2], [0, 5]], [[3, 2], [0, 5]]], spread: 1 },
  { drop: -2, arms: RAISED, legs: [[[2, 3], [-3, 6]], [[-1, 4], [-5, 7]]], spread: 0.5 },
  { drop: 0, arms: RAISED, legs: [[[1, 5], [1, 10]], [[0, 5], [-1, 10]]], spread: 0.2 },
]);
export const LEAP_STEPS = LEAPS.length;

export const leap = (person, kit, facing, step) => {
  const { drop, arms, legs, spread } = LEAPS[step];
  const isSide = isAcross(facing);
  const straight = legs.map(([knee, ankle], index) => [
    [SIDES[index] * spread * 2, knee[1]],
    [SIDES[index] * spread, ankle[1]],
  ]);
  return drawUpright(person, kit, facing, {
    y: LEAP_Y + drop,
    arms: isSide ? arms.across : arms.facing,
    legs: isSide ? legs : straight,
  });
};
