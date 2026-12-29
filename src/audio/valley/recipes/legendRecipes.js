import { SoundCue } from '../../../domain/soundscape/soundCues.js';
import { Priority } from '../voiceLimit.js';
import { between, composed, noise, repeat, tone } from './ingredients.js';

const { LOW } = Priority;
const RIVER_NOTES = Object.freeze([392, 440, 523, 440]);

const whistle = (from, to, delay) =>
  tone({ from, to, gain: 0.045, seconds: 0.26, attack: 0.07, delay });

const sung = (from, index) => [
  tone({ from, gain: 0.05, seconds: 0.42, attack: 0.16, delay: index * 0.24 }),
  tone({ from: from * 1.5, gain: 0.014, seconds: 0.36, attack: 0.16, delay: index * 0.24 }),
];

const hoof = (from, delay) =>
  noise({ filter: 'lowpass', from, to: 150, gain: 0.1, seconds: 0.06, attack: 0.008, delay });

export const LEGEND_RECIPES = Object.freeze({
  [SoundCue.PAPER_FLAP]: composed(LOW, (random) =>
    repeat(3, 0.13, noise({ from: between(random, 1400, 1900), to: 2300, q: 0.7, gain: 0.05, seconds: 0.09, attack: 0.03 })),
  ),
  [SoundCue.BIRD_WHISTLE]: composed(LOW, (random) => {
    const pitch = between(random, 1850, 2000);
    return [whistle(pitch, pitch * 1.01, 0), whistle(pitch * 1.12, pitch * 1.1, 0.36)];
  }),
  [SoundCue.WHIRL]: composed(LOW, (random) => [
    noise({ from: 500, to: between(random, 1300, 1700), q: 0.8, gain: 0.09, seconds: 0.6, attack: 0.25 }),
    noise({ from: 1500, to: 600, q: 0.8, gain: 0.08, seconds: 0.6, attack: 0.2, delay: 0.45 }),
    whistle(1320, 1560, 0.5),
  ]),
  [SoundCue.LOW_GLOW]: composed(LOW, (random) => {
    const pitch = between(random, 196, 220);
    return [1, 1.5, 2].map((ratio, index) =>
      tone({ from: pitch * ratio, to: pitch * ratio * 1.03, gain: 0.05 / (index + 1), seconds: 0.95, attack: 0.4, delay: index * 0.1 }),
    );
  }),
  [SoundCue.RIVER_VOICE]: composed(LOW, () => RIVER_NOTES.flatMap(sung)),
  [SoundCue.FAR_HOOVES]: composed(LOW, (random) => {
    const from = between(random, 420, 520);
    return [0, 0.38, 0.76].flatMap((delay) => [hoof(from, delay), hoof(from * 0.85, delay + 0.13)]);
  }),
  [SoundCue.ROOT_KNOCK]: composed(LOW, (random) => {
    const from = between(random, 128, 150);
    return [0, 0.42, 0.84].flatMap((delay) => [
      tone({ wave: 'triangle', from, to: from * 0.7, gain: 0.09, seconds: 0.16, attack: 0.008, delay }),
      noise({ filter: 'lowpass', from: 520, to: 240, gain: 0.07, seconds: 0.07, delay }),
    ]);
  }),
  [SoundCue.HUSH]: composed(LOW, (random) => [
    noise({ filter: 'lowpass', from: between(random, 320, 420), to: 220, gain: 0.07, seconds: 1.1, attack: 0.5 }),
  ]),
});
