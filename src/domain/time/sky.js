import { minutesSince } from './clock.js';
import { keyframe, readCurve } from './dayCurve.js';
import { DAY_MINUTES, atTime } from './timeConfig.js';

const SUNRISE = atTime(5, 30);
const SUNSET = atTime(18, 30);

const NIGHT = Object.freeze([
  keyframe(atTime(4, 30), 1),
  keyframe(atTime(6, 15), 0),
  keyframe(atTime(18), 0),
  keyframe(atTime(20), 1),
]);
const GLOW = Object.freeze([
  keyframe(atTime(4, 30), 0),
  keyframe(atTime(5, 45), 1),
  keyframe(atTime(8), 0),
  keyframe(atTime(16), 0),
  keyframe(atTime(18, 30), 1),
  keyframe(atTime(20), 0),
]);

const travel = (clock, from, to) => {
  const progress = minutesSince(clock, from) / ((to - from + DAY_MINUTES) % DAY_MINUTES);
  return progress < 1 ? { progress, height: Math.sin(progress * Math.PI) } : null;
};

export const describeSky = (clock) => {
  const [night] = readCurve(NIGHT, clock);
  const [glow] = readCurve(GLOW, clock);
  return {
    sun: travel(clock, SUNRISE, SUNSET),
    moon: travel(clock, SUNSET, SUNRISE),
    night,
    glow,
  };
};
