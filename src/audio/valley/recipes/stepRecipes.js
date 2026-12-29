import { SoundCue } from '../../../domain/soundscape/soundCues.js';
import { Priority } from '../voiceLimit.js';
import { composed, between, noise, tone } from './ingredients.js';

const { LOW } = Priority;

export const STEP_RECIPES = Object.freeze({
  [SoundCue.STEP_GRASS]: composed(LOW, (random) => [
    noise({ from: between(random, 1500, 2100), to: 900, q: 0.6, gain: 0.42, seconds: 0.075, attack: 0.012 }),
    noise({ filter: 'lowpass', from: 480, to: 220, gain: 0.42, seconds: 0.05 }),
  ]),
  [SoundCue.STEP_DIRT]: composed(LOW, (random) => [
    noise({ filter: 'lowpass', from: between(random, 620, 800), to: 300, gain: 0.42, seconds: 0.055 }),
    noise({ from: 1700, q: 1.2, gain: 0.05, seconds: 0.03, delay: 0.02 }),
  ]),
  [SoundCue.STEP_TILLED]: composed(LOW, (random) => [
    noise({ filter: 'lowpass', from: between(random, 380, 480), to: 160, gain: 0.55, seconds: 0.09, attack: 0.01 }),
    noise({ from: 1100, to: 600, q: 0.9, gain: 0.08, seconds: 0.06, delay: 0.03 }),
  ]),
  [SoundCue.STEP_STONE]: composed(LOW, (random) => [
    tone({ wave: 'triangle', from: between(random, 300, 360), to: 170, gain: 0.13, seconds: 0.035 }),
    noise({ from: between(random, 1900, 2400), q: 2, gain: 0.17, seconds: 0.03 }),
  ]),
  [SoundCue.STEP_WOOD]: composed(LOW, (random) => [
    tone({ wave: 'triangle', from: between(random, 165, 200), to: 95, gain: 0.2, seconds: 0.07 }),
    noise({ from: 820, to: 500, q: 1.8, gain: 0.16, seconds: 0.04 }),
  ]),
  [SoundCue.STEP_SAND]: composed(LOW, (random) => [
    noise({ from: between(random, 2300, 2900), to: 1300, q: 0.5, gain: 0.16, seconds: 0.12, attack: 0.03 }),
    noise({ filter: 'lowpass', from: 300, to: 180, gain: 0.2, seconds: 0.06 }),
  ]),
  [SoundCue.STEP_SNOW]: composed(LOW, (random) => [
    noise({ from: between(random, 900, 1150), to: 1500, q: 1.6, gain: 0.2, seconds: 0.07, attack: 0.015 }),
    noise({ from: 1700, to: 1000, q: 1.4, gain: 0.11, seconds: 0.08, attack: 0.02, delay: 0.05 }),
  ]),
  [SoundCue.STEP_LEAVES]: composed(LOW, (random) => [
    noise({ from: between(random, 2500, 3300), to: 1500, q: 0.7, gain: 0.3, seconds: 0.09, attack: 0.01 }),
    noise({ from: between(random, 3600, 4300), q: 1.4, gain: 0.12, seconds: 0.03, delay: 0.05 }),
    noise({ filter: 'lowpass', from: 420, to: 200, gain: 0.34, seconds: 0.05 }),
  ]),
  [SoundCue.STEP_RUG]: composed(LOW, (random) => [
    noise({ filter: 'lowpass', from: between(random, 260, 330), to: 150, gain: 0.4, seconds: 0.07, attack: 0.008 }),
  ]),
});
