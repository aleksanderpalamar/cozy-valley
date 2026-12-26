import { SoundCue } from '../../../domain/soundscape/soundCues.js';
import { Priority } from '../voiceLimit.js';
import { between, composed, noise, tone } from './ingredients.js';

const { LOW, MEDIUM } = Priority;

const ring = (from, gain, delay = 0) =>
  tone({ from, to: from * 0.985, gain, seconds: 0.13, attack: 0.002, delay });

const tableThud = (delay = 0) =>
  noise({ filter: 'lowpass', from: 420, to: 180, gain: 0.16, seconds: 0.06, delay });

export const MEAL_RECIPES = Object.freeze({
  [SoundCue.PLATE]: composed(MEDIUM, (random) => [
    tableThud(),
    ring(between(random, 1300, 1450), 0.05, 0.01),
    ring(between(random, 1900, 2100), 0.03, 0.05),
  ]),
  [SoundCue.CUTLERY]: composed(LOW, (random) => [
    ring(between(random, 2100, 2500), 0.032),
    ring(between(random, 2700, 3100), 0.02, between(random, 0.08, 0.13)),
    noise({ from: 2600, to: 1900, q: 2, gain: 0.03, seconds: 0.05, attack: 0.01, delay: 0.16 }),
  ]),
  [SoundCue.CUP]: composed(LOW, (random) => [
    ring(between(random, 1000, 1150), 0.045),
    tableThud(0.02),
  ]),
});
