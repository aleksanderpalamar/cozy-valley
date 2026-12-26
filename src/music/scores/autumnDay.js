import { Beat, Figure, Timbre } from '../figures.js';

const STEPS = 'A5e*3 Bb5e A5q A5e Bb5e';
const BOW = 'A5e G5s A5s Bb5e A5e G5q rq';
const LOW_STEPS = 'A4e*3 Bb4e A4q A4e Bb4e';
const LOW_BOW = 'A4e G4s A4s Bb4e A4e G4q rq';
const STEPS_BASS = 'F3e*3 C3e F3q F3e C3e';
const BOW_BASS = 'F3e*2 Bb2e B2e C3q rq';
const HIGH_STEPS_BASS = 'F4e*3 C4e F4q F4e C4e';
const HIGH_BOW_BASS = 'F4e*2 Bb3e B3e C4q rq';
const STAMP_BASS = '(F3e*3 C3e)*2';
const STEPS_CHORDS = 'F F F C7 F F F C7';
const BOW_CHORDS = 'F F Bb Bm7b5 C C C C';
const CADENCE_CHORDS = 'F F F C7 F F Bb C7';
const THIRDS = 'F5e*3 G5e F5q F5e G5e';
const THIRDS_BOW = 'F5e E5s F5s G5e F5e E5q rq';

export const AUTUMN_DAY = Object.freeze({
  beatsPerMinute: 104,
  barTicks: 32,
  form: Object.freeze(['dance', 'echo', 'harvest', 'reply', 'pair', 'horns', 'toast']),
  sections: Object.freeze({
    dance: {
      melody: `${STEPS} | ${STEPS} | ${BOW}`,
      bass: `${STEPS_BASS} | ${STEPS_BASS} | ${BOW_BASS}`,
      chords: `${STEPS_CHORDS} | ${STEPS_CHORDS} | ${BOW_CHORDS}`,
      figure: Figure.BUBBLE,
      beat: Beat.DANCE,
    },
    echo: {
      melody: `${LOW_STEPS} | ${LOW_STEPS} | ${LOW_BOW}`,
      bass: `${STEPS_BASS} | ${STEPS_BASS} | ${BOW_BASS}`,
      chords: `${STEPS_CHORDS} | ${STEPS_CHORDS} | ${BOW_CHORDS}`,
      figure: Figure.OFFBEAT,
      beat: Beat.TREAD,
      timbre: Timbre.HOLLOW,
      level: 0.75,
    },
    harvest: {
      melody: `
        A5e*3 C6e D5q D5e*2 | G5e*3 Bb5e C5q C5e F5e |
        (A5e*3 Bb5e)*2 | A5e*3 Bb5e A5e G5s A5s Bb5e G5e`,
      bass: `
        F3e A3e*2 F3e G3q G3e*2 | G3e C4e*2 C3e F3q F3e*2 |
        ${STAMP_BASS} | F3e*3 C3e F3e*2 Bb2e C3e`,
      chords: `F F Gm Gm | C7 C7 F F | ${STEPS_CHORDS} | ${CADENCE_CHORDS}`,
      figure: Figure.BUBBLE,
      beat: Beat.DANCE,
    },
    reply: {
      melody: 'A5q rq A4e*3 Bb4e | (A4e*3 Bb4e)*2 | A4e G4s A4s Bb4e G4e F4q rq',
      bass: `F2q rq F3e*3 C3e | ${STAMP_BASS} | F3e*2 Bb2e C3e F2q rq`,
      chords: `F F F F F F F C7 | ${STEPS_CHORDS} | F F Bb C7 F F F F`,
      figure: Figure.OFFBEAT,
      beat: Beat.TREAD,
      timbre: Timbre.HOLLOW,
      level: 0.75,
    },
    pair: {
      melody: `${STEPS} | ${STEPS} | ${BOW} | ${STEPS} | ${STEPS} | ${BOW}`,
      counter: `${THIRDS} | ${THIRDS} | ${THIRDS_BOW} | ${THIRDS} | ${THIRDS} | ${THIRDS_BOW}`,
      bass: `
        ${STEPS_BASS} | ${STEPS_BASS} | ${BOW_BASS} |
        ${HIGH_STEPS_BASS} | ${HIGH_STEPS_BASS} | ${HIGH_BOW_BASS}`,
      beat: Beat.TREAD,
    },
    horns: {
      melody: `
        F6e C6e*3 D6q C6e*2 | F6e C6e*3 D6q C6e*2 |
        D6q C6e*2 F6e E6s D6s C6e Bb5e | A5q G5q F5q rq |
        F5e C5e*3 D5q C5e*2 | F5e C5e*3 D5q C5e*2 |
        D5q C5e*2 F5e E5s D5s C5e Bb4e | C5q Bb4q A4e A5e*2 Bb5e`,
      counter: `
        A5e*4 Bb5q A5e*2 | A5e*4 Bb5q A5e*2 | Bb5q A5e*2 rh | C5q Bb4q A4q rq |
        A4e*4 Bb4q A4e*2 | A4e*4 Bb4q A4e*2 | Bb4q A4e*2 rh | A4q G4q F4e re rq`,
      bass: `
        F4e*4 Bb3q F3e F4e | F4e*4 Bb3q F3e F4e | Bb3q F3e F4e F4q E4q | F4q C4q F3q rq |
        F3e*4 Bb2q F2e F3e | F3e*4 Bb2q F2e F3e | Bb2q F2e F3e F3q E3q | F3q C3q F3e*3 C3e`,
      beat: Beat.WALK,
      level: 0.85,
    },
    toast: {
      melody: `
        (A5e*3 Bb5e)*2 | A5e G5s A5s Bb5e G5e A5q rq |
        (A4e*3 Bb4e)*2 | A4e*3 Bb4e A4e G4s A4s Bb4e G4e | A4q rh.`,
      bass: `
        ${STAMP_BASS} | F3e*2 Bb2e C3e F2q rq |
        ${STAMP_BASS} | F3e*3 C3e F3e*2 Bb2e C3e | F2q rh.`,
      chords: `${STEPS_CHORDS} | F F Bb C7 F F F F | ${STEPS_CHORDS} | ${CADENCE_CHORDS} | F`,
      figure: Figure.BUBBLE,
      beat: Beat.DANCE,
    },
  }),
});
