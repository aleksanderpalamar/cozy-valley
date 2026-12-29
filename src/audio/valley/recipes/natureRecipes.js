import { NatureCall } from '../../../domain/soundscape/soundCues.js';
import { Priority } from '../voiceLimit.js';
import { between, composed, noise, repeat, tone } from './ingredients.js';

const { LOW } = Priority;

const drop = (random, { lowest, highest, gain }) => {
  const from = between(random, lowest, highest);
  return tone({ from, to: from * 1.5, gain, seconds: 0.06 });
};

const clink = (random, delay) =>
  tone({ from: between(random, 1500, 2300), gain: 0.03, seconds: 0.18, delay });

const rustle = (random, delay) =>
  noise({
    from: between(random, 1600, 2500),
    to: 1100,
    q: 0.6,
    gain: 0.09,
    seconds: between(random, 0.15, 0.3),
    attack: 0.07,
    delay,
  });

export const NATURE_RECIPES = Object.freeze({
  [NatureCall.CRICKET]: composed(LOW, (random) => {
    const from = between(random, 3000, 3500);
    const pulse = tone({ from, gain: 0.022, seconds: 0.045, attack: 0.014 });
    return [...repeat(3, 0.06, pulse), ...repeat(3, 0.06, { ...pulse, delay: 0.36 })];
  }),
  [NatureCall.CICADA]: composed(LOW, (random) => {
    const from = between(random, 2700, 3100);
    return repeat(16, 0.085, noise({ from, q: 9, gain: 0.05, seconds: 0.08, attack: 0.035 }));
  }),
  [NatureCall.FROG]: composed(LOW, (random) => {
    const from = between(random, 190, 260);
    return repeat(
      2,
      0.24,
      tone({ wave: 'triangle', from, to: from * 1.35, gain: 0.09, seconds: 0.13, attack: 0.03 }),
    );
  }),
  [NatureCall.FALLING_LEAVES]: composed(LOW, (random) => [
    rustle(random, 0),
    rustle(random, between(random, 0.12, 0.25)),
  ]),
  [NatureCall.GATE_CHIME]: composed(LOW, (random) => {
    const from = between(random, 620, 700);
    return [1, 2.4].map((ratio, index) =>
      tone({ from: from * ratio, gain: 0.034 / (index + 1), seconds: 1.8 - index * 0.6, attack: 0.02 }),
    );
  }),
  [NatureCall.BRANCH]: composed(LOW, (random) => [
    tone({ wave: 'triangle', from: between(random, 150, 190), to: 125, gain: 0.05, seconds: 0.35, attack: 0.1 }),
    rustle(random, 0.12),
  ]),
  [NatureCall.TRUNK_CREAK]: composed(LOW, (random) => {
    const from = between(random, 92, 118);
    return [
      tone({ wave: 'triangle', from, to: from * 1.18, gain: 0.05, seconds: 0.7, attack: 0.28 }),
      tone({ wave: 'triangle', from: from * 1.5, to: from * 1.36, gain: 0.018, seconds: 0.5, attack: 0.2, delay: 0.3 }),
      noise({ filter: 'lowpass', from: 420, to: 260, gain: 0.05, seconds: 0.6, attack: 0.25 }),
    ];
  }),
  [NatureCall.CANOPY_DRIP]: composed(LOW, (random) => [
    drop(random, { lowest: 480, highest: 820, gain: 0.026 }),
    noise({ from: between(random, 1700, 2300), to: 1200, q: 1.1, gain: 0.05, seconds: 0.05, delay: 0.02 }),
  ]),
  [NatureCall.FISH_JUMP]: composed(LOW, (random) => [
    noise({ from: 1000, to: 500, q: 0.9, gain: 0.12, seconds: 0.16, attack: 0.01 }),
    drop(random, { lowest: 300, highest: 420, gain: 0.09 }),
  ]),
  [NatureCall.RAINDROP]: composed(LOW, (random) => [
    drop(random, { lowest: 620, highest: 1150, gain: 0.03 }),
    noise({ from: between(random, 1500, 2600), q: 1.6, gain: 0.05, seconds: 0.03 }),
  ]),
  [NatureCall.WINDOW_DROP]: composed(LOW, (random) => [
    noise({ from: between(random, 1100, 1700), q: 2.4, gain: 0.08, seconds: 0.03 }),
    tone({ wave: 'triangle', from: between(random, 380, 520), to: 300, gain: 0.03, seconds: 0.03 }),
  ]),
  [NatureCall.THUNDER]: composed(LOW, (random) => [
    noise({ filter: 'lowpass', from: 190, to: 70, gain: 0.3, seconds: between(random, 2.6, 3.6), attack: 0.5 }),
    noise({ filter: 'lowpass', from: 130, to: 60, gain: 0.2, seconds: 2.2, attack: 0.7, delay: 0.9 }),
  ]),
  [NatureCall.DRIP]: composed(LOW, (random) => [
    drop(random, { lowest: 720, highest: 1250, gain: 0.075 }),
  ]),
  [NatureCall.CRYSTAL]: composed(LOW, (random) => {
    const from = between(random, 1050, 1500);
    return [1, 1.5, 2].map((ratio, index) =>
      tone({
        from: from * ratio,
        gain: 0.05 / (index + 1),
        seconds: 1.1,
        attack: 0.05,
        delay: index * 0.14,
      }),
    );
  }),
  [NatureCall.STONE_ECHO]: composed(LOW, (random) => [
    tone({ wave: 'triangle', from: between(random, 260, 340), to: 210, gain: 0.07, seconds: 0.08 }),
    noise({ from: 1300, q: 3, gain: 0.05, seconds: 0.04 }),
  ]),
  [NatureCall.DEEP_DRIP]: composed(LOW, (random) => [
    drop(random, { lowest: 330, highest: 520, gain: 0.07 }),
    { ...drop(random, { lowest: 330, highest: 520, gain: 0.028 }), delay: 0.42 },
  ]),
  [NatureCall.PASSAGE_WIND]: composed(LOW, (random) => {
    const from = between(random, 420, 620);
    return [noise({ from, to: from * 0.7, q: 2.2, gain: 0.06, seconds: between(random, 1.8, 2.6), attack: 0.8 })];
  }),
  [NatureCall.CRACKLE]: composed(LOW, (random) =>
    Array.from({ length: 1 + Math.floor(random() * 3) }, () =>
      noise({
        from: between(random, 1300, 2600),
        q: 2.2,
        gain: between(random, 0.05, 0.13),
        seconds: 0.022,
        delay: between(random, 0, 0.2),
      }),
    ),
  ),
  [NatureCall.CROCKERY]: composed(LOW, (random) => [clink(random, 0), clink(random, 0.11)]),
  [NatureCall.PAGE]: composed(LOW, (random) => [
    noise({ from: between(random, 1500, 1900), to: 2700, q: 0.7, gain: 0.055, seconds: 0.24, attack: 0.09 }),
  ]),
  [NatureCall.STAMP]: composed(LOW, () =>
    repeat(2, 0.28, noise({ filter: 'lowpass', from: 480, to: 190, gain: 0.17, seconds: 0.06 })),
  ),
  [NatureCall.SHELF]: composed(LOW, (random) => [
    tone({ wave: 'triangle', from: between(random, 170, 210), to: 130, gain: 0.06, seconds: 0.09 }),
    noise({ from: 900, to: 500, q: 1.2, gain: 0.07, seconds: 0.1, attack: 0.03, delay: 0.06 }),
  ]),
});
