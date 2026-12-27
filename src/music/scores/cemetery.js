import { Beat, Figure, Timbre } from '../figures.js';

const CALL = 'A4q D5q. E5e | F5h E5q';
const WALK_BASS = 'D3h. | D3h A2q | G2h. | A2h E3q | Bb2h. | F2h C3q | G2h Bb2q | A2h.';

export const CEMETERY = Object.freeze({
  beatsPerMinute: 63,
  barTicks: 24,
  form: Object.freeze(['gate', 'path', 'names', 'light', 'pause', 'path', 'flowers']),
  sections: Object.freeze({
    gate: {
      melody: 'rh. | rh. | rh A4q | rh.',
      bass: 'D3h. | Bb2h. | G2h. | A2h.',
      chords: 'Dm | Bb | Gm | A',
      figure: Figure.LULLABY,
      beat: Beat.NONE,
      timbre: Timbre.HOLLOW,
      level: 0.72,
    },
    path: {
      melody: `
        ${CALL} | D5q. C5e Bb4q | A4h rq |
        Bb4q D5q. F5e | A5h G5q | F5q. E5e D5q | E5h rq`,
      bass: WALK_BASS,
      chords: 'Dm | Dm | Gm | A | Bb | F | Gm | A',
      figure: Figure.LULLABY,
      beat: Beat.NONE,
      timbre: Timbre.HOLLOW,
      level: 0.88,
    },
    names: {
      melody: `
        A4q D5q. E5e | F5h A5q | G5q. F5e D5q | E5h C5q |
        F5q. E5e C5q | D5q Bb4q G4q | A4q C#5q. E5e | D5h rq`,
      counter: `
        rq F4h | rq A4h | rq Bb4h | rq G4h |
        rq A4h | rq G4h | rq G4h | F4h.`,
      bass: 'D3h. | D3h C3q | Bb2h. | C3h E3q | F3h C3q | Bb2h G2q | A2h. | D3h.',
      beat: Beat.NONE,
      timbre: Timbre.HOLLOW,
    },
    light: {
      melody: `
        C5q F5q. G5e | A5q G5h | F5q. D5e Bb4q | C5h rq |
        D5q G5q. A5e | Bb5h A5q | G5q. E5e C5q | F5h rq`,
      bass: 'F2h. | C3h. | Bb2h. | F2h A2q | G2h. | Bb2h D3q | C3h Bb2q | F2h.',
      chords: 'F | C | Bb | F | Gm | Bb | C7 | F',
      figure: Figure.HARPSICHORD,
      beat: Beat.NONE,
      timbre: Timbre.THIN,
      level: 0.8,
    },
    pause: {
      melody: 'rh. | A5q F5h | rh. | E5q C#5h',
      bass: 'D3h. | rh. | Bb2h. | A2h.',
      chords: 'Dm | Dm | Bb | A',
      figure: Figure.REST,
      beat: Beat.NONE,
      timbre: Timbre.HOLLOW,
      level: 0.62,
    },
    flowers: {
      melody: `
        ${CALL} | D5q. Bb4e G4q | F4h rq | F4q Bb4q. D5e |
        Bb4h A4q | G4q. E4e A4q | D4h. | rh. | rh.`,
      bass: 'D3h. | D3h A2q | G2h. | D3h C3q | Bb2h. | G2h. | A2h. | D3h. | A2h. | D2h.',
      chords: 'Dm | Dm | Gm | Dm | Bb | Gm | A7 | Dm | A | Dm',
      figure: Figure.LULLABY,
      beat: Beat.NONE,
      timbre: Timbre.HOLLOW,
      level: 0.76,
    },
  }),
});
