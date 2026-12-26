import { Timbre } from '../../../music/figures.js';
import { LayerKind } from '../soundLayers.js';

const NOTE_SECONDS = 0.09;

export const noise = ({ filter = 'bandpass', from, to = from, q = 0.8, gain, seconds, attack = 0.003, delay = 0 }) =>
  Object.freeze({ kind: LayerKind.NOISE, filter, from, to, q, gain, seconds, attack, delay });

export const tone = ({ wave = 'sine', from, to = from, gain, seconds, attack = 0.004, delay = 0 }) =>
  Object.freeze({ kind: LayerKind.TONE, wave, from, to, gain, seconds, attack, delay });

export const melody = (pitches, { gain, seconds = NOTE_SECONDS, timbre = Timbre.BRIGHT, delay = 0 }) =>
  pitches.map((pitch, index) =>
    Object.freeze({
      kind: LayerKind.NOTE,
      pitch,
      timbre,
      gain,
      seconds,
      delay: delay + index * seconds,
    }),
  );

export const repeat = (count, everySeconds, layer) =>
  Array.from({ length: count }, (_, index) =>
    Object.freeze({ ...layer, delay: layer.delay + index * everySeconds }),
  );

export const fixed = (priority, layers) =>
  Object.freeze({ priority, compose: () => layers });

export const tuned = (priority, layers) =>
  Object.freeze({ ...fixed(priority, layers), isTuned: true });

export const composed = (priority, compose) => Object.freeze({ priority, compose });

export const between = (random, lowest, highest) => lowest + random() * (highest - lowest);
