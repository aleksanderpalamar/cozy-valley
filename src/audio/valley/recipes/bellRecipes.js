import { SoundCue } from '../../../domain/soundscape/soundCues.js';
import { Priority } from '../voiceLimit.js';
import { noise, tone, tuned } from './ingredients.js';

const PRIME = 196;
const RING_SECONDS = 4.6;

const partial = (ratio, gain, share) =>
  tone({ from: PRIME * ratio, gain, seconds: RING_SECONDS * share, attack: 0.006 });

const TOLL = Object.freeze([
  noise({ filter: 'lowpass', from: 900, to: 260, gain: 0.12, seconds: 0.09 }),
  partial(0.5, 0.13, 1),
  partial(0.503, 0.06, 1),
  partial(1, 0.16, 0.8),
  partial(1.2, 0.11, 0.65),
  partial(1.5, 0.05, 0.5),
  partial(2, 0.1, 0.42),
  partial(2.67, 0.035, 0.25),
  partial(4, 0.02, 0.14),
]);

export const BELL_RECIPES = Object.freeze({
  [SoundCue.BELL]: tuned(Priority.HIGH, TOLL),
});
