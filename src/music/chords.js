import { SEMITONES, toSemitone } from './pitchNames.js';

const CHORD = /^([A-G](?:#|b)?)(|m|7|m7b5|dim|dim7|sus4|7sus4)$/;

const INTERVALS = Object.freeze({
  '': Object.freeze([0, 4, 7]),
  m: Object.freeze([0, 3, 7]),
  7: Object.freeze([0, 4, 7, 10]),
  m7b5: Object.freeze([0, 3, 6, 10]),
  dim: Object.freeze([0, 3, 6]),
  dim7: Object.freeze([0, 3, 6, 9]),
  sus4: Object.freeze([0, 5, 7]),
  '7sus4': Object.freeze([0, 5, 7, 10]),
});

const wrap = (semitone) => ((semitone % SEMITONES) + SEMITONES) % SEMITONES;

export const readChord = (symbol, floor) => {
  const match = CHORD.exec(symbol);
  if (match === null) throw new Error(`Cifra desconhecida: ${symbol}`);
  const [, root, quality] = match;
  return INTERVALS[quality]
    .map((interval) => floor + wrap(toSemitone(root) + interval - floor))
    .toSorted((low, high) => low - high);
};
