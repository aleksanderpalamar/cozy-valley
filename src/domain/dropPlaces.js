import { FEET_CENTER_OFFSET_Y, toPixels } from './location.js';
import { flood } from './reach.js';
import { stepOf } from './targeting.js';
import { toTile } from './tapTarget.js';
import { tileKey } from './tiles.js';

export const DropRoom = Object.freeze({
  ON_FOOT: Object.freeze({ ahead: 16, clearance: 12 }),
  ABOARD: Object.freeze({ ahead: 44, clearance: 36 }),
});

const SPREAD = 48;
const GAP = 16;
const CLEARANCE = 12;

const distanceBetween = (first, second) => Math.hypot(first.x - second.x, first.y - second.y);

const STEPS = Array.from({ length: (2 * SPREAD) / GAP + 1 }, (_, index) => index * GAP - SPREAD);

const OFFSETS = Object.freeze(
  STEPS.flatMap((y) => STEPS.map((x) => Object.freeze({ x, y }))).sort(
    (first, second) => Math.hypot(first.x, first.y) - Math.hypot(second.x, second.y),
  ),
);

const feetOf = (location) => {
  const { x, y } = toPixels(location);
  return { x, y: y + FEET_CENTER_OFFSET_Y };
};

const isClear = (place, taken) => taken.every((other) => distanceBetween(place, other) >= CLEARANCE);

export const findDropPlaces = (map, location, taken, count, room = DropRoom.ON_FOOT) => {
  const feet = feetOf(location);
  const step = stepOf(location.facing);
  const reachable = flood(map.solid, toTile(feet));
  const places = OFFSETS.map(({ x, y }) => ({
    x: Math.round(feet.x + step.x * room.ahead + x),
    y: Math.round(feet.y + step.y * room.ahead + y),
  }))
    .filter((place) => distanceBetween(place, feet) >= room.clearance)
    .filter((place) => reachable.has(tileKey(toTile(place))) && isClear(place, taken))
    .slice(0, count);
  return [...places, ...Array(count - places.length).fill(feet)];
};
