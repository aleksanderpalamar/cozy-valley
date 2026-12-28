import { NatureCall } from '../../../domain/soundscape/soundCues.js';
import { Priority } from '../voiceLimit.js';
import { between, composed, noise, tone } from './ingredients.js';

const { LOW } = Priority;
const CLAPS = Object.freeze([0, 0.3, 0.6, 0.9]);

const flap = (random, delay) =>
  noise({
    from: between(random, 700, 1100),
    to: 500,
    q: 0.7,
    gain: 0.06,
    seconds: between(random, 0.09, 0.16),
    attack: 0.03,
    delay,
  });

const clap = (random, delay) =>
  noise({
    from: between(random, 900, 1300),
    to: 700,
    q: 1.1,
    gain: between(random, 0.035, 0.06),
    seconds: 0.05,
    attack: 0.004,
    delay: delay + between(random, 0, 0.03),
  });

export const FESTIVAL_RECIPES = Object.freeze({
  [NatureCall.BUNTING]: composed(LOW, (random) => [flap(random, 0), flap(random, 0.14), flap(random, 0.31)]),
  [NatureCall.SOFT_CLAPS]: composed(LOW, (random) =>
    CLAPS.flatMap((delay) => [clap(random, delay), clap(random, delay)]),
  ),
  [NatureCall.CHAIR]: composed(LOW, (random) => [
    noise({ filter: 'lowpass', from: 380, to: 240, gain: 0.08, seconds: 0.12, attack: 0.03 }),
    tone({ from: between(random, 150, 180), to: 120, gain: 0.05, seconds: 0.07, delay: 0.14 }),
  ]),
});
