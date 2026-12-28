import { Beat, Figure, Timbre } from '../figures.js';

export const COMMUNITY_DANCE = Object.freeze({
  beatsPerMinute: 100,
  barTicks: 32,
  form: Object.freeze(['call', 'ring', 'ring', 'center', 'snow', 'ring', 'center', 'breath']),
  sections: Object.freeze({
    call: {
      melody: 'A4q. B4e A4q F#4q | E4h. rq | A4q D5e E5e F#5q D5q | E5h. rq',
      bass: 'D3h A2h | A2h. rq | D3h A2h | A2h. rq',
      chords: 'D | A | D | A',
      figure: Figure.REST,
      beat: Beat.NONE,
      timbre: Timbre.HOLLOW,
      level: 0.8,
    },
    ring: {
      melody: `
        A4q D5q F#5q E5e D5e | F#5q. E5e D5h | G5q F#5e E5e D5q B4q | C#5q. D5e E5h |
        A4q D5q F#5q E5e D5e | B4q D5q F#5h | E5q G5q C#5q E5q | D5h. rq`,
      bass: 'D3h A2h | D3h A2h | G2h B2h | A2h E3h | D3h A2h | B2h F#2h | A2h E3h | D3h A2h',
      chords: 'D | D | G | A | D | Bm | A7 | D',
      figure: Figure.OFFBEAT,
      beat: Beat.WALK,
      timbre: Timbre.HOLLOW,
      level: 0.9,
    },
    center: {
      melody: `
        B4e D5e G5q G5q F#5e E5e | F#5q A5q F#5h | E5e F#5e G5q E5q C#5q | D5q F#5q A4h |
        B4e D5e G5q A5q G5e F#5e | F#5q D5q A4h | E5q. F#5e G5e E5e C#5q | D5h. rq`,
      bass: 'G2h D3h | D3h A2h | A2h E3h | D3h F#2h | G2h D3h | D3h A2h | A2h C#3h | D3h D2h',
      chords: 'G | D | A7 | D | G | D | A7 | D',
      figure: Figure.BUBBLE,
      beat: Beat.WALK,
      timbre: Timbre.BRIGHT,
      level: 0.84,
    },
    snow: {
      melody: `
        B4q. C#5e D5q F#5q | C#5q A4q F#4h | G4q B4q D5q. E5e | F#5h. rq |
        G5q F#5q E5q B4q | D5q. C#5e B4h | C#5q E5q A5q G5e F#5e | E5h. rq`,
      bass: 'B2h F#2h | F#2h C#3h | G2h D3h | D3h A2h | E2h B2h | B2h F#2h | A2h E3h | A2h. rq',
      chords: 'Bm | F#m | G | D | Em | Bm | A | A7',
      figure: Figure.REST,
      beat: Beat.TREAD,
      timbre: Timbre.THIN,
      level: 0.76,
    },
    breath: {
      melody: 'F#5q E5q D5h | B4q D5q A4h | G4q B4q A4q C#5q | D4h. rq',
      bass: 'D3h A2h | G2h D3h | E3h A2h | D3h. rq',
      chords: 'D | G | A7 | D',
      figure: Figure.REST,
      beat: Beat.NONE,
      timbre: Timbre.HOLLOW,
      level: 0.72,
    },
  }),
});
