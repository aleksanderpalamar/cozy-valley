import { SoundCue } from '../../../domain/soundscape/soundCues.js';
import { Timbre } from '../../../music/figures.js';
import { Priority } from '../voiceLimit.js';
import { between, composed, fixed, melody, noise, repeat, tone } from './ingredients.js';

const { MEDIUM, HIGH } = Priority;

const knock = (from, to, gain, delay = 0) =>
  tone({ wave: 'triangle', from, to, gain, seconds: 0.09, delay });

export const TOOL_RECIPES = Object.freeze({
  [SoundCue.TILL]: fixed(HIGH, [
    noise({ from: 1300, to: 420, q: 0.7, gain: 0.34, seconds: 0.1 }),
    knock(150, 62, 0.3),
    noise({ from: 900, to: 500, q: 0.8, gain: 0.12, seconds: 0.13, attack: 0.03, delay: 0.07 }),
  ]),
  [SoundCue.CHOP]: fixed(HIGH, [
    knock(260, 110, 0.32),
    noise({ from: 1500, to: 800, q: 2.2, gain: 0.34, seconds: 0.055 }),
    noise({ from: 2300, q: 1.4, gain: 0.06, seconds: 0.05, delay: 0.06 }),
  ]),
  [SoundCue.MINE]: fixed(HIGH, [
    tone({ wave: 'triangle', from: 1180, to: 1080, gain: 0.09, seconds: 0.16 }),
    noise({ from: 2500, to: 1500, q: 2.4, gain: 0.24, seconds: 0.04 }),
    knock(200, 90, 0.22),
  ]),
  [SoundCue.POUR]: composed(HIGH, (random) => [
    noise({ from: 2100, to: 1300, q: 0.7, gain: 0.2, seconds: 0.5, attack: 0.09 }),
    ...Array.from({ length: 6 }, () =>
      tone({
        from: between(random, 700, 1100),
        to: between(random, 1100, 1500),
        gain: 0.028,
        seconds: 0.05,
        delay: between(random, 0.08, 0.42),
      }),
    ),
  ]),
  [SoundCue.REFILL]: fixed(HIGH, [
    noise({ from: 480, to: 1250, q: 1.6, gain: 0.32, seconds: 0.6, attack: 0.08 }),
    tone({ from: 260, to: 620, gain: 0.07, seconds: 0.55, attack: 0.08 }),
    tone({ from: 520, to: 860, gain: 0.07, seconds: 0.08, delay: 0.56 }),
  ]),
  [SoundCue.BUILD]: fixed(HIGH, [
    ...repeat(3, 0.17, knock(230, 120, 0.3)),
    ...repeat(3, 0.17, noise({ from: 1700, q: 2.4, gain: 0.24, seconds: 0.04 })),
    ...melody([67, 74, 79], { gain: 0.07, seconds: 0.1, timbre: Timbre.HOLLOW, delay: 0.56 }),
  ]),
  [SoundCue.FELL]: fixed(HIGH, [
    tone({ wave: 'triangle', from: 190, to: 120, gain: 0.08, seconds: 0.3, attack: 0.1, delay: 0.08 }),
    noise({ from: 2400, to: 900, q: 0.5, gain: 0.22, seconds: 0.55, attack: 0.3, delay: 0.1 }),
    knock(110, 46, 0.36, 0.5),
    noise({ filter: 'lowpass', from: 900, to: 260, gain: 0.3, seconds: 0.3, delay: 0.5 }),
  ]),
  [SoundCue.CRUMBLE]: composed(HIGH, (random) =>
    Array.from({ length: 6 }, (_, index) =>
      noise({
        from: between(random, 700, 1500),
        to: 420,
        q: 1.5,
        gain: 0.26 - index * 0.03,
        seconds: 0.07,
        delay: 0.05 + index * between(random, 0.045, 0.06),
      }),
    ),
  ),
  [SoundCue.CRYSTAL_BREAK]: composed(HIGH, (random) => [
    noise({ from: 1500, to: 700, q: 1.5, gain: 0.2, seconds: 0.07, delay: 0.05 }),
    ...[1, 1.25, 1.5].map((ratio, index) =>
      tone({ from: between(random, 1150, 1350) * ratio, gain: 0.05 / (index + 1), seconds: 0.35, delay: 0.08 + index * 0.06 }),
    ),
  ]),
  [SoundCue.WEAR]: fixed(MEDIUM, [
    tone({ wave: 'triangle', from: 340, to: 290, gain: 0.08, seconds: 0.14, attack: 0.02, delay: 0.16 }),
    tone({ wave: 'triangle', from: 290, to: 240, gain: 0.07, seconds: 0.18, attack: 0.02, delay: 0.28 }),
  ]),
  [SoundCue.BREAK]: fixed(HIGH, [
    noise({ from: 1900, to: 600, q: 1.4, gain: 0.32, seconds: 0.09, delay: 0.08 }),
    knock(300, 90, 0.26, 0.08),
    ...repeat(3, 0.09, noise({ from: 1200, to: 700, q: 2, gain: 0.1, seconds: 0.05, delay: 0.2 })),
    ...melody([64, 60], { gain: 0.06, seconds: 0.16, timbre: Timbre.HOLLOW, delay: 0.3 }),
  ]),
  [SoundCue.CAST]: fixed(HIGH, [
    noise({ from: 700, to: 2100, q: 1.2, gain: 0.17, seconds: 0.26, attack: 0.1 }),
  ]),
  [SoundCue.SPLASH]: fixed(HIGH, [
    noise({ from: 1500, to: 600, q: 0.8, gain: 0.24, seconds: 0.2 }),
    tone({ from: 380, to: 720, gain: 0.1, seconds: 0.09, delay: 0.03 }),
  ]),
  [SoundCue.BITE]: fixed(HIGH, [
    tone({ from: 300, to: 640, gain: 0.17, seconds: 0.09 }),
    tone({ from: 340, to: 760, gain: 0.15, seconds: 0.1, delay: 0.13 }),
  ]),
  [SoundCue.REEL]: fixed(MEDIUM, [
    ...repeat(4, 0.045, noise({ from: 1700, q: 3, gain: 0.26, seconds: 0.022 })),
    noise({ from: 900, to: 1300, q: 1, gain: 0.12, seconds: 0.18, attack: 0.05 }),
  ]),
});
