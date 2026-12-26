import { Beat, Figure, Timbre } from '../figures.js';

export const AUTUMN_NIGHT = Object.freeze({
  beatsPerMinute: 76,
  barTicks: 24,
  form: Object.freeze(['embers', 'drowsing', 'sleep']),
  sections: Object.freeze({
    embers: {
      melody: `
        rh. | rh. | rh. | E5h.~ | E5h. | Bb5h.~ | Bb5q A5q G5q |
        A5h. | G#5h. | A5h.~ | A5q G5q F#5q |
        G5h.~ | G5q F#5q E5q | F#5h. | G5q A5q B5q`,
      bass: `
        D3h. | D3h. | D3h. | D3h. | C#3h. | C#3h. | C#3h. |
        C3h. | D3h. | D#3h. | D#3h. |
        A#2h. | A#2h. | A2h. | G2h.`,
      chords: `
        Dm | Bb | Dsus4 | Edim | C#dim7 | C#dim7 | C#dim7 |
        D7 | E7 | D#dim7 | D#dim7 | A#dim7 | A#dim7 | B7 | G`,
      figure: Figure.HARPSICHORD,
      beat: Beat.NONE,
      timbre: Timbre.HOLLOW,
    },
    drowsing: {
      melody: `
        F5h.~ | F5q E5q D5q | E5h. | F5q G5q A5q |
        Bb5h.~ | Bb5q Ab5q G5q | Ab5h.~ | Ab5q G5q F5q |
        G5h.~ | G5h. | F5h.~ | F5h.~ | F5q E5q D5q | E5h. | F5h.`,
      bass: `
        G#2h. | G#2h. | G2h. | F2h. | E2h. | E2h. | B2h. | B2h. |
        Bb2h. | Ab2h. | Ab2h. | G2h. | G2h. | G2h. | G#2h.`,
      chords: `
        G#dim7 | G#dim7 | A7 | Dm | C7 | C7 | Bdim7 | Bdim7 |
        C7 | Fm | Fm | G7 | G7 | A7 | G#dim7`,
      figure: Figure.HARPSICHORD,
      beat: Beat.NONE,
      timbre: Timbre.HOLLOW,
    },
    sleep: {
      melody: `
        E5q F5q G5q | A5h. | G5h. | F5h. | E5h. | F5h. | G5h. | F5h. | E5h. | F5h. |
        E5h.~ | E5h.~ | E5h.~ | E5h.~ | E5h.`,
      bass: 'A2h. | A2h. | A2h. | A2h. | A2h. | A2h. | A2h. | A2h. | A2h. | A2h. | A2h. | A2h. | A2h. | A2h. | A2h.',
      chords: 'A7 | Dm | A7 | Dm | A | Dm | A7 | Dm | A | Dm | A7sus4 | A7sus4 | A | A | A',
      figure: Figure.HARPSICHORD,
      beat: Beat.NONE,
      timbre: Timbre.HOLLOW,
      level: 0.8,
    },
  }),
});
