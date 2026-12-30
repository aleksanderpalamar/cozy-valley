import { FISH } from '../domain/fish.js';
import { FishingPhase } from '../domain/fishing.js';
import { flightOf } from './rodMotion.js';

export const NIBBLES_MS = Object.freeze([950, 420]);
export const APPROACH_MS = 1500;

const CAST_ARC = 26;
const HANGING = 6;
const NIBBLE_MS = 150;
const SUNK = 5;
const BOB_MS = 420;
const FIGHT = Object.freeze({ ms: 210, reach: 5 });
const HAUL = 0.6;
const APPROACH_REACH = 26;
const SHADOW_DEPTH = 5;
const SHADOW_ALPHA = 0.5;

const mix = (from, to, share) => from + (to - from) * share;
const { CASTING, WAITING, BITE, REELING } = FishingPhase;

const isNibbling = ({ phase, remainingMs }) =>
  phase === WAITING && NIBBLES_MS.some((at) => remainingMs <= at && remainingMs > at - NIBBLE_MS);

export const nibblesPassed = ({ phase, remainingMs }) =>
  phase === WAITING ? NIBBLES_MS.filter((at) => remainingMs <= at).length : 0;

const fly = (line, { tip, rest }) => {
  const flight = flightOf(line);
  if (flight === 0) return { x: tip.x, y: tip.y + HANGING };
  return {
    x: mix(tip.x, rest.x, flight),
    y: mix(tip.y, rest.y, flight ** 1.4) - Math.sin(flight * Math.PI) * CAST_ARC,
  };
};

const fight = ({ hits, fishId, reelMs }, { rest, near }) => {
  const share = (hits / FISH[fishId].hits) * HAUL;
  return {
    x: mix(rest.x, near.x, share) + Math.sin(reelMs / FIGHT.ms) * FIGHT.reach,
    y: mix(rest.y, near.y, share) + SUNK - 2,
  };
};

export const placeFloat = (line, spots, time) => {
  const { rest } = spots;
  switch (line.phase) {
    case CASTING:
      return fly(line, spots);
    case REELING:
      return fight(line, spots);
    case BITE:
      return { x: rest.x + Math.sin(time / 60), y: rest.y + SUNK };
    default:
      return { x: rest.x, y: rest.y + (isNibbling(line) ? 2 : Math.sin(time / BOB_MS)) };
  }
};

export const placeShadow = (line, float) => {
  const y = float.y + SHADOW_DEPTH;
  if (line.phase === BITE) return { x: float.x, y, alpha: SHADOW_ALPHA, isLeft: false };
  if (line.phase === REELING) {
    return { x: float.x, y, alpha: SHADOW_ALPHA, isLeft: Math.cos(line.reelMs / FIGHT.ms) < 0 };
  }
  if (line.phase !== WAITING || line.remainingMs > APPROACH_MS) return null;
  const share = 1 - line.remainingMs / APPROACH_MS;
  const side = line.waitMs % 2 < 1 ? 1 : -1;
  return { x: float.x + side * APPROACH_REACH * (1 - share) ** 1.5, y, alpha: SHADOW_ALPHA * Math.min(1, share * 1.6), isLeft: side > 0 };
};
