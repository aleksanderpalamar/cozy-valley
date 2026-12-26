import { SoundCue } from '../../../domain/soundscape/soundCues.js';
import { Timbre } from '../../../music/figures.js';
import { Priority } from '../voiceLimit.js';
import { fixed, melody, noise, tone } from './ingredients.js';

const { LOW, MEDIUM } = Priority;

const paper = (from, to) => noise({ from, to, q: 0.6, gain: 0.09, seconds: 0.1, attack: 0.03 });

export const INTERFACE_RECIPES = Object.freeze({
  [SoundCue.OPEN]: fixed(MEDIUM, [paper(1100, 2100)]),
  [SoundCue.CLOSE]: fixed(MEDIUM, [paper(1900, 900)]),
  [SoundCue.SELECT]: fixed(LOW, [
    tone({ wave: 'triangle', from: 620, to: 600, gain: 0.06, seconds: 0.035 }),
  ]),
  [SoundCue.CONFIRM]: fixed(
    MEDIUM,
    melody([72, 79], { gain: 0.045, seconds: 0.055, timbre: Timbre.HOLLOW }),
  ),
  [SoundCue.REFUSE]: fixed(MEDIUM, [
    tone({ wave: 'triangle', from: 220, to: 175, gain: 0.12, seconds: 0.13, attack: 0.01 }),
  ]),
});
