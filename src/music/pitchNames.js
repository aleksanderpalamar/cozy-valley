export const SEMITONES = 12;

const NATURALS = Object.freeze({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 });
const ACCIDENTALS = Object.freeze({ '': 0, '#': 1, '##': 2, b: -1 });

export const toSemitone = (name) => NATURALS[name[0]] + ACCIDENTALS[name.slice(1)];
