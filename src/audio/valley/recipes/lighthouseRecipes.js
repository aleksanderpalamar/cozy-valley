import { NatureCall, SoundCue } from '../../../domain/soundscape/soundCues.js';
import { Timbre } from '../../../music/figures.js';
import { Priority } from '../voiceLimit.js';
import { between, composed, fixed, melody, noise, tone } from './ingredients.js';

const { LOW, HIGH } = Priority;

export const LIGHTHOUSE_RECIPES = Object.freeze({
  [NatureCall.TIMBER_CREAK]: composed(LOW, (random) => {
    const pitch = between(random, 130, 190);
    return [
      tone({ wave: 'triangle', from: pitch, to: pitch * 1.25, gain: 0.05, seconds: between(random, 0.3, 0.6), attack: 0.12 }),
      noise({ from: pitch * 4, to: pitch * 5, q: 3, gain: 0.035, seconds: 0.35, attack: 0.15, delay: 0.05 }),
    ];
  }),
  [NatureCall.FAR_SURF]: composed(LOW, (random) => [
    noise({ filter: 'lowpass', from: 260, to: 620, gain: 0.13, seconds: between(random, 2.2, 3.2), attack: 1.3 }),
    noise({ filter: 'lowpass', from: 700, to: 240, gain: 0.08, seconds: 2.4, attack: 0.4, delay: 1.7 }),
  ]),
  [NatureCall.GLASS_WIND]: composed(LOW, (random) => {
    const pitch = between(random, 420, 560);
    return [
      noise({ from: pitch, to: pitch * 1.4, q: 5, gain: 0.09, seconds: between(random, 1.6, 2.6), attack: 0.9 }),
      noise({ from: pitch * 1.5, to: pitch, q: 6, gain: 0.05, seconds: 1.6, attack: 0.7, delay: 0.8 }),
    ];
  }),
  [NatureCall.GEAR_TICK]: composed(LOW, (random) => [
    tone({ wave: 'triangle', from: between(random, 620, 700), to: 480, gain: 0.045, seconds: 0.05 }),
    noise({ filter: 'lowpass', from: 520, to: 260, gain: 0.05, seconds: 0.09, delay: 0.09 }),
  ]),
  [SoundCue.KINDLE]: fixed(HIGH, [
    noise({ from: 2400, to: 900, q: 0.7, gain: 0.16, seconds: 0.3, attack: 0.06 }),
    ...melody([60, 67, 72, 76], { gain: 0.07, seconds: 0.14, timbre: Timbre.HOLLOW, delay: 0.2 }),
    tone({ from: 262, to: 262, gain: 0.06, seconds: 0.7, attack: 0.25, delay: 0.45 }),
  ]),
});
