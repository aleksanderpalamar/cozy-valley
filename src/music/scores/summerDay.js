import { Beat, Figure, Timbre } from '../figures.js';

const GUST_IN_D = 'rs A4s Bb4s C5s D5s E5s F#5s G5s A5e re';
const GUST_IN_G = 'rs Bb4s C5s D5s Eb5s F#5s G5s A5s Bb5e re';
const HIGH_GUST = 'rs D5s E5s F#5s G5s A5s Bb5s C6s D6e re';
const RISING = 'Eb4s D4s F#4s E4s G4s F#4s A4s G4s Bb4s A4s C5s Bb4s | D5s C5s Eb5s D5s F5s E5s G5s F#5s A5s G5s Bb5s A5s';
const FALLING = 'D6s C6s Bb5s A5s G5s F#5s E5s D5s C5s Bb4s A4s';

export const SUMMER_DAY = Object.freeze({
  beatsPerMinute: 132,
  barTicks: 24,
  form: Object.freeze(['thunder', 'hail', 'gusts', 'pressure', 'downpour']),
  sections: Object.freeze({
    thunder: {
      melody: `
        G4s G3s*11 | F4s G3s*11 | Eb4s G3s*11 | D4s G3s*7 G3e re | rh. |
        D5s D4s*11 | C5s D4s*11 | Bb4s D4s*11 | A4s D4s*7 D4e re |
        rs D5s C5s Bb4s A4s G4s F#4s E4s D4s C4s Bb3s A3s`,
      bass: `
        G3e G2e*5 | F3e G2e*5 | Eb3e G2e*5 | D3e G2e*4 re | rh. |
        D4e D3e*5 | C4e D3e*5 | Bb3e D3e*5 | A3e D3e*4 re | rh.`,
      chords: 'Gm | Gm | Gm | Gm | Gm | D7 | D7 | Gm | D7 | D7',
      figure: Figure.WALTZ,
      beat: Beat.CHASE,
    },
    hail: {
      melody: `
        G3s*12 | G3s G5s F5s Eb5s D5s C5s Bb4s A4s G4s F4s Eb4s D4s |
        C4s*12 | C4s Bb5s A5s G5s F5s Eb5s D5s C5s Bb4s A4s G4s F4s |
        Eb4s*12 | Eb4s ${FALLING} |
        G4s*12 | G4s ${FALLING} |
        G4s*12 | (D5s G4s*3)*3`,
      bass: `
        G2e*6 | G2e*6 | C3e*6 | C3e*6 | Eb3e*6 | Eb3e*6 |
        G3e*6 | G3e*6 | G3e*6 | G3q D4e G3e D4e G3e`,
      chords: 'Gm | Gm | Cm | Cm | Cm | Cm | Gm | Gm | Gm | Gm',
      figure: Figure.GALLOP,
      beat: Beat.CHASE,
    },
    gusts: {
      melody: `
        D4s A4s Bb4s C5s D5s E5s F#5s G5s A5e re | ${GUST_IN_D} | ${GUST_IN_G} | ${HIGH_GUST} |
        ${HIGH_GUST} | ${GUST_IN_D} | ${GUST_IN_G} | ${HIGH_GUST} |
        (Bb5s G5s D5s Bb4s)*3 | (D5s Bb4s G4s D4s)*3 | (G4s D4s Bb3s G3s)*3`,
      bass: `
        (D3e D4e)*3 | (D3e C4e)*3 | (D3e Bb3e)*3 | (D3e A3e)*3 |
        (D3e D4e)*3 | (D3e C4e)*3 | (D3e Bb3e)*3 | (D3e A3e)*3 |
        G2e*6 | G2e*6 | G2e*6`,
      chords: 'D | D7 | Gm | D | D | D7 | Gm | D | Gm | Gm | Gm',
      figure: Figure.WALTZ,
      beat: Beat.CHASE,
    },
    pressure: {
      melody: `${RISING} | ${RISING}`,
      bass: 'G2q rh | rh. | G2q rh | rh.',
      chords: 'Gm | Gm | Gm | Gm',
      figure: Figure.NONE,
      beat: Beat.TREAD,
      timbre: Timbre.HOLLOW,
      level: 0.8,
    },
    downpour: {
      melody: `
        D4s*12 | (G4s D4s Bb3s G3s)*3 | G4s*12 | F#4s*12 |
        (G4s D4s Bb3s G3s)*3 | G4s*12 | F#4s*12 |
        G4s*4 Bb4s*4 D5s*4 | G5s*4 Bb5s*4 G5s*4 | D5s*4 Bb4s*4 G4s*4`,
      bass: `
        D3s D4s C4s Bb3s A3s Bb3s A3s G3s F#3s E3s D3s C3s | Bb2e*6 | C3e*6 | D3e*6 |
        G2e*2 Bb2e*4 | C3e*6 | D3e*6 | (G2e G3e)*3 | (G2e G3e)*3 | (G2e G3e)*3`,
      chords: 'D7 | Gm | Am7b5 | D7 | Gm | Am7b5 | D7 | Gm | Gm | Gm',
      figure: Figure.GALLOP,
      beat: Beat.CHASE,
    },
  }),
});
