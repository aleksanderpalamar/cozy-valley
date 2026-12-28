import { Direction } from '../domain/direction.js';
import { HOLDING_ARMS, LOWERED_ARMS, RAISED_ARMS, TUCKED_ARMS } from './parts/arms.js';
import { HANDS_UP, HANDS_UP_SIDE } from './parts/body.js';
import { CHEWING_MOUTH, CHEWING_SIDE_MOUTH, RESTING_MOUTH } from './parts/head.js';
import { compose, dye, move, overlay } from './pixelGrid.js';
import { Step, bow, facingSide, standFacing } from './poses.js';

export const Stance = Object.freeze({ RAISE: 'raise', STRIKE: 'strike', HOLD: 'hold' });

const STANCES = Object.freeze({
  [Stance.RAISE]: Object.freeze({ arms: RAISED_ARMS, depth: 0 }),
  [Stance.STRIKE]: Object.freeze({ arms: LOWERED_ARMS, depth: 1 }),
  [Stance.HOLD]: Object.freeze({ arms: HOLDING_ARMS, depth: 0 }),
});

const workFacing = (person, facing, stance, isBlinking = false) => {
  const { arms, depth } = STANCES[stance];
  return bow(standFacing({ ...person, arms }, facing, Step.STILL, isBlinking), depth);
};

export const drawWorking = facingSide(workFacing);

const SIP_DEPTH = 2;
const HANDS = Object.freeze({
  [Direction.DOWN]: Object.freeze([HANDS_UP]),
  [Direction.UP]: Object.freeze([]),
  [Direction.RIGHT]: Object.freeze([HANDS_UP_SIDE]),
});

const chewingMouth = (facing, isSwallowing) => {
  if (facing === Direction.DOWN) return [isSwallowing ? RESTING_MOUTH : CHEWING_MOUTH];
  return facing === Direction.RIGHT && !isSwallowing ? [CHEWING_SIDE_MOUTH] : [];
};

const careFacing = (person, facing, { isSipping, isLow }) => {
  const depth = (isSipping ? SIP_DEPTH : 0) + (isLow ? 1 : 0);
  const reaching = { ...person, arms: TUCKED_ARMS };
  const figure = bow(standFacing(reaching, facing, Step.STILL, true), depth);
  const mouth = isSipping
    ? []
    : chewingMouth(facing, isLow).map((piece) => move(dye(piece, person.mouthInks), 0, depth));
  const hands = HANDS[facing].map((piece) => dye(piece, person.sleeves.inks));
  return overlay(figure, compose(figure, [...mouth, ...hands]));
};

export const drawCaring = facingSide(careFacing);
