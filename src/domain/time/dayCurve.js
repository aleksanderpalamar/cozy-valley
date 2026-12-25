import { DAY_MINUTES } from './timeConfig.js';
import { minutesSince } from './clock.js';

const mix = (from, to, amount) => from.map((value, index) => value + (to[index] - value) * amount);

export const keyframe = (at, ...values) => Object.freeze({ at, values: Object.freeze(values) });

export const readCurve = (frames, clock) => {
  const nextIndex = frames.findIndex(({ at }) => at > clock.minutes);
  const next = frames.at(nextIndex === -1 ? 0 : nextIndex);
  const previous = frames.at(frames.indexOf(next) - 1);
  const span = (next.at - previous.at + DAY_MINUTES) % DAY_MINUTES;
  return mix(previous.values, next.values, minutesSince(clock, previous.at) / span);
};
