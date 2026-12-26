import { SoundCue } from '../../../domain/soundscape/soundCues.js';
import { Timbre } from '../../../music/figures.js';
import { Priority } from '../voiceLimit.js';
import { fixed, melody, noise, repeat, tone } from './ingredients.js';

const { MEDIUM, HIGH } = Priority;

const latch = (delay) => noise({ from: 1500, q: 2.6, gain: 0.16, seconds: 0.03, delay });

const creak = (from, to, delay = 0) =>
  tone({ wave: 'triangle', from, to, gain: 0.055, seconds: 0.2, attack: 0.06, delay });

const thud = (gain, delay = 0) =>
  tone({ wave: 'triangle', from: 130, to: 68, gain, seconds: 0.1, delay });

export const ITEM_RECIPES = Object.freeze({
  [SoundCue.PLANT]: fixed(HIGH, [
    ...repeat(3, 0.05, noise({ from: 2100, to: 1500, q: 1.6, gain: 0.09, seconds: 0.03 })),
    noise({ filter: 'lowpass', from: 520, to: 220, gain: 0.34, seconds: 0.09, delay: 0.16 }),
  ]),
  [SoundCue.HARVEST]: fixed(HIGH, [
    noise({ from: 1800, to: 900, q: 0.7, gain: 0.18, seconds: 0.09 }),
    tone({ from: 240, to: 460, gain: 0.12, seconds: 0.07, delay: 0.05 }),
    ...melody([74, 79, 86], { gain: 0.1, delay: 0.1 }),
  ]),
  [SoundCue.PICKUP]: fixed(HIGH, melody([76, 81, 88], { gain: 0.12 })),
  [SoundCue.STOW]: fixed(MEDIUM, [
    noise({ filter: 'lowpass', from: 700, to: 300, gain: 0.26, seconds: 0.07, attack: 0.01 }),
    tone({ wave: 'triangle', from: 210, to: 150, gain: 0.12, seconds: 0.06, delay: 0.04 }),
  ]),
  [SoundCue.FEED]: fixed(HIGH, [
    ...repeat(6, 0.045, noise({ from: 2000, to: 1500, q: 1.3, gain: 0.18, seconds: 0.04 })),
  ]),
  [SoundCue.CRAFT]: fixed(HIGH, [
    ...repeat(2, 0.13, noise({ from: 1400, to: 900, q: 1.8, gain: 0.22, seconds: 0.05 })),
    ...repeat(2, 0.13, thud(0.18)),
    ...melody([72, 76, 79], { gain: 0.09, delay: 0.3 }),
  ]),
  [SoundCue.EAT]: fixed(HIGH, [
    ...repeat(3, 0.15, noise({ from: 1300, to: 700, q: 1.1, gain: 0.2, seconds: 0.06, attack: 0.008 })),
    ...repeat(3, 0.15, noise({ filter: 'lowpass', from: 340, to: 200, gain: 0.16, seconds: 0.05 })),
  ]),
  [SoundCue.DRINK]: fixed(HIGH, [
    tone({ from: 300, to: 480, gain: 0.13, seconds: 0.09 }),
    tone({ from: 280, to: 450, gain: 0.12, seconds: 0.09, delay: 0.2 }),
    tone({ from: 260, to: 430, gain: 0.1, seconds: 0.1, delay: 0.4 }),
  ]),
  [SoundCue.COIN]: fixed(HIGH, melody([83, 88], { gain: 0.12 })),
  [SoundCue.DOOR]: fixed(MEDIUM, [
    latch(0),
    creak(210, 290, 0.03),
    thud(0.26, 0.24),
    noise({ filter: 'lowpass', from: 600, to: 240, gain: 0.24, seconds: 0.08, delay: 0.24 }),
  ]),
  [SoundCue.GATE]: fixed(MEDIUM, [creak(330, 440), latch(0.17), thud(0.1, 0.17)]),
  [SoundCue.CHEST_OPEN]: fixed(MEDIUM, [
    latch(0),
    creak(180, 270, 0.04),
    ...melody([67, 72], { gain: 0.05, timbre: Timbre.HOLLOW, delay: 0.16 }),
  ]),
  [SoundCue.CHEST_CLOSE]: fixed(MEDIUM, [creak(240, 180), thud(0.22, 0.12), latch(0.14)]),
});
