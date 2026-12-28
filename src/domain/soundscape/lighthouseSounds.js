import { RegionId } from '../regionIds.js';
import { FactId } from '../lore/factIds.js';
import { NatureCall } from './soundCues.js';

const { TIMBER_CREAK, FAR_SURF, GLASS_WIND, GEAR_TICK } = NatureCall;
const NO_CALLS = Object.freeze([]);
const NO_AIR = Object.freeze({ sea: 0, wind: 0 });

const room = (sea, wind, rhythms) =>
  Object.freeze({
    air: Object.freeze({ sea, wind }),
    calls: Object.freeze(
      Object.entries(rhythms).map(([call, every]) => Object.freeze({ call, every })),
    ),
  });

const ROOMS = Object.freeze({
  [RegionId.LIGHTHOUSE]: room(0.75, 0.25, { [TIMBER_CREAK]: 14, [FAR_SURF]: 9 }),
  [RegionId.LIGHTHOUSE_WORKS]: room(0.6, 0.5, { [TIMBER_CREAK]: 10, [FAR_SURF]: 13, [GLASS_WIND]: 19 }),
  [RegionId.LANTERN_ROOM]: room(0.55, 0.85, { [GLASS_WIND]: 8, [FAR_SURF]: 12, [TIMBER_CREAK]: 23 }),
});

const TURNING = Object.freeze({
  [RegionId.LIGHTHOUSE_WORKS]: Object.freeze([Object.freeze({ call: GEAR_TICK, every: 2.4 })]),
  [RegionId.LANTERN_ROOM]: Object.freeze([Object.freeze({ call: GEAR_TICK, every: 5 })]),
});

export const LIGHTHOUSE_FLOORS = Object.freeze(Object.keys(ROOMS));

export const airInside = (regionId) => ROOMS[regionId]?.air ?? NO_AIR;

export const listLighthouseCalls = ({ location, exploration }) => {
  const { regionId } = location;
  const isTurning = exploration.facts.includes(FactId.GENTLE_LIGHT);
  return [...(ROOMS[regionId]?.calls ?? NO_CALLS), ...((isTurning && TURNING[regionId]) || NO_CALLS)];
};
