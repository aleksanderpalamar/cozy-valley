import { keyframe, readCurve } from './dayCurve.js';
import { atTime } from './timeConfig.js';

const TINT = Object.freeze([
  keyframe(atTime(4), 128, 138, 202),
  keyframe(atTime(5, 15), 160, 152, 206),
  keyframe(atTime(6), 236, 200, 194),
  keyframe(atTime(6, 45), 255, 226, 198),
  keyframe(atTime(8), 255, 255, 255),
  keyframe(atTime(15, 30), 255, 255, 255),
  keyframe(atTime(17), 255, 236, 200),
  keyframe(atTime(18, 15), 252, 204, 172),
  keyframe(atTime(19, 15), 196, 162, 196),
  keyframe(atTime(20, 30), 138, 146, 208),
]);

const LAMPS = Object.freeze([
  keyframe(atTime(5, 30), 1),
  keyframe(atTime(6, 45), 0),
  keyframe(atTime(17, 30), 0),
  keyframe(atTime(19, 15), 1),
]);

const WINDOWS = Object.freeze([
  keyframe(atTime(0), 0),
  keyframe(atTime(5), 0),
  keyframe(atTime(5, 45), 0.8),
  keyframe(atTime(7), 0),
  keyframe(atTime(17, 30), 0),
  keyframe(atTime(19), 1),
  keyframe(atTime(22, 45), 1),
]);

export const resolveDaylight = (clock) => {
  const [lamps] = readCurve(LAMPS, clock);
  const [windows] = readCurve(WINDOWS, clock);
  return { tint: readCurve(TINT, clock).map(Math.round), lamps, windows };
};
