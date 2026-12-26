import { SoundCue } from '../../domain/soundscape/soundCues.js';
import { Timbre } from '../../music/figures.js';

const NOTE_SECONDS = 0.09;
const NOTE_GAIN = 0.14;

const burst = (settings) => Object.freeze({ delay: 0, ...settings });

const RECIPES = Object.freeze({
  [SoundCue.STEP]: Object.freeze({
    bursts: [burst({ type: 'lowpass', cutoff: 760, gain: 0.45, seconds: 0.05 })],
  }),
  [SoundCue.TOOL]: Object.freeze({
    bursts: [burst({ type: 'bandpass', cutoff: 1100, slidesTo: 500, gain: 0.46, seconds: 0.09 })],
    thump: Object.freeze({ from: 190, to: 70, gain: 0.3, seconds: 0.1 }),
  }),
  [SoundCue.WATER]: Object.freeze({
    bursts: [
      burst({ type: 'bandpass', cutoff: 1700, slidesTo: 700, gain: 0.5, seconds: 0.26 }),
      burst({ type: 'bandpass', cutoff: 900, slidesTo: 1500, gain: 0.32, seconds: 0.16, delay: 0.16 }),
    ],
  }),
  [SoundCue.PICKUP]: Object.freeze({ notes: [76, 81, 88] }),
  [SoundCue.COIN]: Object.freeze({ notes: [83, 88] }),
});

export const createSoundEffects = ({ context, voices, noise, output }) => ({
  play(cue) {
    const { bursts = [], thump = null, notes = [] } = RECIPES[cue];
    const now = context.currentTime;
    bursts.forEach(({ delay, ...settings }) => noise.burst(settings, now + delay, output));
    if (thump !== null) noise.thump(thump, now, output);
    notes.forEach((pitch, index) =>
      voices.playPulse(
        { pitch, timbre: Timbre.BRIGHT },
        { gain: NOTE_GAIN, when: now + index * NOTE_SECONDS, seconds: NOTE_SECONDS },
        output,
      ),
    );
  },
});
