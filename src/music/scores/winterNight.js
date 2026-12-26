import { Beat, Figure, Timbre } from '../figures.js';

const HOMECOMING = 'Ab5s G5s F5s Eb5s D5e Ab5e*2 G5e re G5e';
const PATTER = 'F5s D5s C5s Bb4s G5s Ab5s Bb5s G5s F5e Bb4e re';

export const WINTER_NIGHT = Object.freeze({
  beatsPerMinute: 58,
  barTicks: 32,
  form: Object.freeze(['hearth', 'window', 'blanket']),
  sections: Object.freeze({
    hearth: {
      melody: `
        Eb5e Bb5s Ab5s G5e F5s Eb5s F5e Bb4e re Bb4e | ${HOMECOMING} |
        F5e G5s Ab5s Bb5e C6s D6s Eb5e F5s G5s Ab5e Bb5s C6s |
        D5e Eb5s F5s G5e Ab5s Bb5s C5e D5s Eb5s F5e G5s Eb5s`,
      bass: `
        Eb3e*4 Bb2e*4 | Bb2e*4 Eb3e*4 |
        D3e*4 C3e*4 | Bb2e*4 Ab2e*2 A2e*2`,
      chords: 'Eb Bb | Bb7 Eb | Bb Cm | Bb Eb Ab F7',
      figure: Figure.RAINDROPS,
      beat: Beat.NONE,
      timbre: Timbre.HOLLOW,
    },
    window: {
      melody: `
        D5q D5s Bb4s A4s Bb4s F5q F5s Bb4s A4s Bb4s |
        G5q G5s Bb4s A4s Bb4s A5q A5s F5s Eb5s F5s |
        Bb5e Bb4e re Bb5e Bb5s A5s G5s F5s Eb5s D5s C5s Bb4s |
        C5q. Bb4e Bb4q rq |
        Bb4e F5s Eb5s D5e C5s Bb4s C5e F4e re F4e |
        Eb5s D5s C5s Bb4s A4e Eb5e*2 D5e re Bb4e`,
      bass: `
        Bb2e*8 | Eb3e*8 | Bb2e*4 F2e*4 |
        F2e*4 Bb2e*4 | Bb2e*4 F2e*4 | F2e*4 Bb2e*4`,
      chords: 'Bb | Eb F7 | Bb F7 | F7 Bb | Bb F | F7 Bb',
      figure: Figure.RAINDROPS,
      beat: Beat.NONE,
      timbre: Timbre.HOLLOW,
    },
    blanket: {
      melody: `
        ${HOMECOMING} | C5e D5s Eb5s F5e G5s Ab5s D5e Eb5s F5s G5e Ab5s Bb5s |
        Eb5e F5s G5s Ab5e Bb5s C6s D5q re D5s Eb5s |
        ${PATTER} D5s Eb5s | ${PATTER} F5s Bb5s |
        G5e F5s Eb5s D5e. Eb5s Eb5h~ | Eb5w~ | Eb5w`,
      bass: `
        Bb2e*4 Eb3e*4 | Ab2e*4 Bb2e*4 | C3e*4 Bb2e*4 |
        Bb2e*8 | Bb2e*8 | Eb2e*2 Bb2e*2 Eb2e*4 | Eb2e*8 | Eb2w`,
      chords: `
        Bb7 Eb | Fm Gm | Ab Bb | Bb Eb Bb Bb | Bb Eb Bb Bb |
        Eb Bb7 Eb Eb | Eb | Eb`,
      figure: Figure.RAINDROPS,
      beat: Beat.NONE,
      timbre: Timbre.HOLLOW,
    },
  }),
});
