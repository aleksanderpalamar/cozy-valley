import { Beat, Figure, Timbre } from '../figures.js';

const RITORNELLO = `
  G#5e*3 F#5s E5s B5q. B5s A5s | G#5e*3 F#5s E5s B5q. B5s A5s |
  G#5e A5s B5s A5e G#5e F#5e D#5e B4e E5e`;
const RITORNELLO_ENDING = `
  G#5e*3 F#5s E5s B5q. B5s A5s | G#5e*3 F#5s E5s B5q. B5s A5s |
  G#5e A5s B5s A5e G#5e F#5q re E5e`;
const RITORNELLO_BASS = 'E3q*4 | E3q*4 | E3e*2 A2e A#2e B2q re E3e';
const RITORNELLO_CHORDS = 'E | E | E A B E';

const GREETING = `
  B5e A5s G#5s A5e B5e C#6e B5q E5e | B5e A5s G#5s A5e B5e C#6e B5q E5e |
  C#6e B5q A5e G#5e F#5s E5s F#5q`;
const GREETING_BASS = 'E3q*4 | E3q*4 | E3q E3e B2e E3e E2e B3e B2e';
const GREETING_CHORDS = 'E A A E | E A A E | A E E B7';

export const SPRING_DAY = Object.freeze({
  beatsPerMinute: 106,
  barTicks: 32,
  form: Object.freeze(['theme', 'echo', 'greeting', 'answer', 'birds', 'greeting', 'springs']),
  sections: Object.freeze({
    theme: {
      melody: RITORNELLO,
      bass: RITORNELLO_BASS,
      chords: RITORNELLO_CHORDS,
      figure: Figure.BUBBLE,
      beat: Beat.WALK,
    },
    echo: {
      melody: RITORNELLO_ENDING,
      bass: RITORNELLO_BASS,
      chords: RITORNELLO_CHORDS,
      figure: Figure.OFFBEAT,
      beat: Beat.TREAD,
      timbre: Timbre.HOLLOW,
      level: 0.7,
    },
    greeting: {
      melody: GREETING,
      bass: GREETING_BASS,
      chords: GREETING_CHORDS,
      figure: Figure.BUBBLE,
      beat: Beat.WALK,
    },
    answer: {
      melody: `
        E5q re E5e B5e A5s G#5s A5e B5e | C#6e B5q E5e B5e A5s G#5s A5e B5e |
        C#6e B5q E5e C#6e B5q A5e | G#5e F#5s E5s F#5q (B5t C#6t B5s re)*2`,
      bass: `
        E2q re E3e E3q*2 | E3q*4 |
        E3q*4 | E3e E2e B3e B2e E2q rq`,
      chords: 'E E E A | A E E A | A E A E | E B7 E E',
      figure: Figure.OFFBEAT,
      beat: Beat.TREAD,
      timbre: Timbre.HOLLOW,
      level: 0.8,
    },
    birds: {
      melody: '(B5t C#6t B5s re)*4 | (B5t C#6t B5s)*6 B5e E5e',
      bass: 'rw | rh E3q rq',
      chords: 'E | E',
      figure: Figure.SPARKLE,
      beat: Beat.NONE,
      timbre: Timbre.THIN,
      level: 0.6,
    },
    springs: {
      melody: `
        E5e G#4s A4s B4s A4s B4s A4s (G#4s A4s)*2 (B4s A4s)*2 |
        (G#4s A4s)*2 (B4s A4s)*2 (G#4s A4s)*2 (B4s C#5s)*2 |
        (D#5s E5s)*2 (F#5s E5s)*2 (D#5s E5s)*2 (F#5s E5s)*2 |
        (D#5s E5s)*2 (F#5s G#5s)*2 (A5s G#5s)*2 F#5s A5s G#5s F#5s |
        G#5e F#5s E5s D#5s C#5s B4s A4s (G#4s A4s)*2 (B4s A4s)*2 |
        (G#4s A4s)*2 (B4s A4s)*2 (G#4s A4s)*2 B4s A4s E5e`,
      bass: 'E3e*8 | E3e*8 | B2e*8 | B2e*8 | E3e*8 | E3e*8',
      chords: 'E | E | B7 | B7 | E | E',
      figure: Figure.OFFBEAT,
      beat: Beat.SHIVER,
      timbre: Timbre.HOLLOW,
      level: 0.8,
    },
  }),
});
