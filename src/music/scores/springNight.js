import { Beat, Figure, Timbre } from '../figures.js';

const SLEEPER = 'G#5q E5q C#5q | G#5e F#5e G#5h | B#4q D#5q G#5q';
const FAREWELL = 'C#5q F#5q A5q | B#4q G#4q F#5q | E5q D#5h';
const FAREWELL_BASS = 'F#2h. | G#2h. | G#2h.';
const FAREWELL_CHORDS = 'F#m | G#7 | C#m G#7 G#7';

export const SPRING_NIGHT = Object.freeze({
  beatsPerMinute: 58,
  barTicks: 24,
  form: Object.freeze(['dream', 'meadow']),
  sections: Object.freeze({
    dream: {
      melody: `
        rh. | ${SLEEPER} |
        B#5e A#5e G#5h | F#5q G#5q D#5q | E5q. D#5e C#5q | G#5q E5q C#5q |
        A5h.~ | A5q F#5q D#5q | G#5h.~ | G#5q E5q C#5q |
        F#5h.~ | F#5q B#4q G#4q | E5q C#5q C#6q | F#5q D#5q G#5q |
        A#5q F##5h | G#5h. | rh.`,
      bass: `
        C#3h. | C#3h. | C#3h. | G#2h. |
        G#2h. | G#2h. | C#3h. | C#3h. |
        F#2h. | B2h. | E3h. | A2h. |
        D#3h. | G#2h. | C#3h. | D#3h. |
        D#3h. | G#2h. | G#2h.`,
      chords: `
        C#m | C#m | C#m | G#7 | G# | G#7 | C#m | C#m |
        F#m | B7 | E | A | D#dim | G#7 | C#m | G# |
        D#7 | G#m | G#7`,
      figure: Figure.REST,
      beat: Beat.NONE,
      timbre: Timbre.HOLLOW,
    },
    meadow: {
      melody: `
        ${SLEEPER} | E5q. D#5e C#5q | G#5q E5q C#5q |
        A5e G#5e A5h~ | A5q F#5q D#5q | B#5e A#5e B#5h | G#5q B#5q G#5q |
        C#6q C#5q rq | ${FAREWELL} | C#5h rq | ${FAREWELL} | C#5h. | rh. | rh.`,
      bass: `
        C#3h. | C#3h. | G#2h. | C#3h. | C#3h. |
        F#2h. | B2h. | G#2h. | G#2h. |
        C#3h. | ${FAREWELL_BASS} | C#3h. | ${FAREWELL_BASS} | C#3h. | C#3h. | C#3h.`,
      chords: `
        C#m | C#m | G#7 | C#m | C#m |
        F#m | B7 | G# | G#7 |
        C#m | ${FAREWELL_CHORDS} | C#m | ${FAREWELL_CHORDS} | C#m | C#m | C#m`,
      figure: Figure.LULLABY,
      beat: Beat.NONE,
      timbre: Timbre.HOLLOW,
    },
  }),
});
