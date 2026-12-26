import { Beat, Figure, Timbre } from '../figures.js';

const DISTANT_THUNDER = Object.freeze({
  melody: 'rw',
  bass: 'G2e*8',
  chords: 'Gm',
  figure: Figure.CHATTER,
  beat: Beat.NONE,
  level: 0.6,
});

export const SUMMER_NIGHT = Object.freeze({
  beatsPerMinute: 62,
  barTicks: 32,
  form: Object.freeze(['weariness', 'thunder', 'sigh', 'thunder', 'plea', 'embers']),
  sections: Object.freeze({
    thunder: DISTANT_THUNDER,
    weariness: {
      melody: 'G5h~ G5q. Bb5e | C5h A5q. D5e | Bb5e. A5s G5q rh',
      bass: 'G2w | C3h D3h | G2h rh',
      chords: 'Gm | Cm D7 | Gm',
      figure: Figure.REST,
      beat: Beat.NONE,
      timbre: Timbre.HOLLOW,
    },
    sigh: {
      melody: `
        G5q. Bb5e A5q. C6e | Eb5q. C6e D5q. Bb4e |
        F5q. Bb5e G5q. Bb5e | D5q C5q Bb4h`,
      bass: 'G2h F3h | C3h Bb2h | Bb2h Eb3h | Bb2q F2q Bb2h',
      chords: 'Gm F7 | Cm Bb | Bb Eb | Bb F7 Bb Bb',
      figure: Figure.REST,
      beat: Beat.NONE,
      timbre: Timbre.HOLLOW,
    },
    plea: {
      melody: `
        F5q. Bb4e Ab5q. F5e | Eb5e. D5s C5q G5q. C5e |
        Bb5q. G5e F#5e. E5s D5q | Bb5q. G5e Ab5q. G5e |
        F#5q. D5e Eb5q. D5e | C6q. D5e Bb5e A5s G5s F#5e. G5s | G5q rh.`,
      bass: `
        Bb2h Ab2h | C3w | G2h D3h | Eb3h C3h |
        D3h C3h | D3h G2q D3q | G2w`,
      chords: 'Bb Bb7 | Cm | Gm D7 | Eb Ab | D7 Cm | D7 D7 Gm D7 | Gm',
      figure: Figure.REST,
      beat: Beat.NONE,
      timbre: Timbre.HOLLOW,
    },
    embers: {
      melody: `
        rh D5h~ | D5h G5q. C6e | C5q. A5e Bb5e A5s G5s F#5e. G5s |
        G5w~ | G5w~ | G5w`,
      bass: 'G2w | G2h C3h | D3h G2q D3q | G2w | G2w | G2w',
      chords: 'Gm | Gm Cm | D7 D7 Gm D7 | Gm | Gm | Gm',
      figure: Figure.LULLABY,
      beat: Beat.NONE,
      timbre: Timbre.HOLLOW,
      level: 0.85,
    },
  }),
});
