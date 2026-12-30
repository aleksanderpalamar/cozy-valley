import { NatureCall, SoundCue } from '../../../domain/soundscape/soundCues.js';
import { Priority } from '../voiceLimit.js';
import { between, composed, fixed, noise, tone } from './ingredients.js';

const { LOW, HIGH } = Priority;

const bubble = (random, delay, gain) => {
  const from = between(random, 260, 620);
  return tone({ from, to: from * 1.7, gain, seconds: 0.07, attack: 0.012, delay });
};

const bubbles = (random, count, every, gain) =>
  Array.from({ length: count }, (_, index) => bubble(random, index * every + random() * every * 0.5, gain));

export const SEA_RECIPES = Object.freeze({
  [SoundCue.SWIM_STROKE]: composed(LOW, (random) => [
    noise({ filter: 'lowpass', from: between(random, 420, 560), to: 180, gain: 0.2, seconds: 0.42, attack: 0.14 }),
    bubble(random, 0.2, 0.02),
  ]),
  [SoundCue.OAR_STROKE]: composed(LOW, (random) => [
    tone({ wave: 'triangle', from: between(random, 170, 205), to: 130, gain: 0.05, seconds: 0.09 }),
    noise({ from: between(random, 780, 980), to: 420, q: 0.7, gain: 0.16, seconds: 0.36, attack: 0.09, delay: 0.08 }),
  ]),
  [SoundCue.DIVE]: composed(HIGH, (random) => [
    noise({ from: 1300, to: 260, q: 0.6, gain: 0.26, seconds: 0.4, attack: 0.012 }),
    noise({ filter: 'lowpass', from: 420, to: 130, gain: 0.3, seconds: 0.6, attack: 0.08, delay: 0.1 }),
    ...bubbles(random, 5, 0.09, 0.05).map((layer) => ({ ...layer, delay: layer.delay + 0.2 })),
  ]),
  [SoundCue.SURFACE]: composed(HIGH, (random) => [
    noise({ from: 380, to: 1500, q: 0.7, gain: 0.2, seconds: 0.34, attack: 0.1 }),
    ...bubbles(random, 3, 0.08, 0.035),
  ]),
  [SoundCue.LOW_AIR]: fixed(HIGH, [
    tone({ wave: 'triangle', from: 392, gain: 0.09, seconds: 0.22, attack: 0.03 }),
    tone({ wave: 'triangle', from: 330, gain: 0.08, seconds: 0.34, attack: 0.03, delay: 0.2 }),
  ]),
  [SoundCue.SIGHTING]: fixed(HIGH, [
    tone({ from: 587, gain: 0.055, seconds: 0.2, attack: 0.02 }),
    tone({ from: 880, gain: 0.05, seconds: 0.4, attack: 0.02, delay: 0.13 }),
  ]),
  [NatureCall.BUBBLES]: composed(LOW, (random) => bubbles(random, 3 + Math.floor(random() * 4), 0.1, 0.03)),
  [NatureCall.REEF_CRACKLE]: composed(LOW, (random) =>
    Array.from({ length: 4 + Math.floor(random() * 5) }, () =>
      noise({ from: between(random, 1700, 3000), q: 3, gain: between(random, 0.02, 0.05), seconds: 0.014, delay: random() * 0.7 }),
    ),
  ),
  [NatureCall.FAR_SONG]: composed(LOW, (random) => {
    const from = between(random, 150, 210);
    return [
      tone({ from, to: from * 1.5, gain: 0.05, seconds: 1.7, attack: 0.7 }),
      tone({ from: from * 1.5, to: from * 1.1, gain: 0.04, seconds: 2, attack: 0.6, delay: 1.5 }),
    ];
  }),
  [NatureCall.HULL_LAP]: composed(LOW, (random) => [
    noise({ from: between(random, 420, 640), to: 260, q: 1.1, gain: 0.08, seconds: 0.24, attack: 0.06 }),
    noise({ from: between(random, 520, 700), to: 300, q: 1.2, gain: 0.05, seconds: 0.2, attack: 0.05, delay: 0.27 }),
  ]),
  [NatureCall.DEEP_GROAN]: composed(LOW, (random) => {
    const from = between(random, 62, 84);
    return [
      tone({ wave: 'triangle', from, to: from * 0.8, gain: 0.06, seconds: 1.6, attack: 0.6 }),
      noise({ filter: 'lowpass', from: 200, to: 110, gain: 0.08, seconds: 1.8, attack: 0.7 }),
    ];
  }),
});
