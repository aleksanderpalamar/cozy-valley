import { createFilter, createNoise } from '../instruments.js';

const SILENT = 0.0001;

export const createChipNoise = (context) => {
  const noise = createNoise(context);

  const fade = (gain, when, seconds) => {
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(gain, when);
    envelope.gain.exponentialRampToValueAtTime(SILENT, when + seconds);
    return envelope;
  };

  return {
    burst({ type, cutoff, slidesTo = cutoff, gain, seconds }, when, output) {
      const source = context.createBufferSource();
      const filter = createFilter(context, type, cutoff);
      source.buffer = noise;
      filter.frequency.setValueAtTime(cutoff, when);
      filter.frequency.linearRampToValueAtTime(slidesTo, when + seconds);
      source.connect(filter).connect(fade(gain, when, seconds)).connect(output);
      source.start(when);
      source.stop(when + seconds);
    },
    thump({ from, to, gain, seconds }, when, output) {
      const oscillator = context.createOscillator();
      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(from, when);
      oscillator.frequency.exponentialRampToValueAtTime(to, when + seconds);
      oscillator.connect(fade(gain, when, seconds)).connect(output);
      oscillator.start(when);
      oscillator.stop(when + seconds);
    },
  };
};
