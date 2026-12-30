import { CAST_MS, FishingPhase } from '../domain/fishing.js';

export const WINDUP = 0.4;

const DRAWN_BACK = -62;
const THROWN = 38;
const SNAP = 0.28;
const TIP = Object.freeze({ x: 5, y: -13 });
const NO_BEND = 0;

const ease = (share) => 1 - (1 - share) ** 2;
const between = (from, to, share) => from + (to - from) * ease(Math.min(1, Math.max(0, share)));

export const castProgress = ({ remainingMs }) => 1 - remainingMs / CAST_MS;
export const flightOf = (line) => Math.max(0, (castProgress(line) - WINDUP) / (1 - WINDUP));

const castAngle = (line) => {
  const progress = castProgress(line);
  if (progress < WINDUP) return between(0, DRAWN_BACK, progress / WINDUP);
  const flight = flightOf(line);
  return flight < SNAP ? between(DRAWN_BACK, THROWN, flight / SNAP) : between(THROWN, 0, (flight - SNAP) / (1 - SNAP));
};

export const rodAngle = (line, time) => {
  switch (line.phase) {
    case FishingPhase.CASTING:
      return castAngle(line);
    case FishingPhase.BITE:
      return 16 + Math.sin(time / 45) * 4;
    case FishingPhase.REELING:
      return 6 + Math.sin(time / 130) * 7;
    default:
      return NO_BEND;
  }
};

export const rodTip = (hand, angle, isFlipped) => {
  const side = isFlipped ? -1 : 1;
  const turn = (angle * Math.PI) / 180;
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  return { x: hand.x + side * (TIP.x * cos - TIP.y * sin), y: hand.y + TIP.x * sin + TIP.y * cos };
};
