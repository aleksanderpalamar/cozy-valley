import { Beat, Figure, Timbre } from '../figures.js';

const stamp = (pitch) => `${pitch}s ${pitch}t*6 ${pitch}s*4`;

const ICICLES = '(C5t C6t*2 G5t*2 Eb5t*2 C5t)*2 (C5t C6t Bb5t Ab5t G5t F5t Eb5t D5t)*2';
const HIGH_ICICLES = '(Eb5t Eb6t*2 C6t*2 G5t*2 Eb5t)*2';
const HIGH_FALL = '(Eb5t Eb6t D6t C6t B5t A5t G5t F5t)*2 (Eb5t C5t Eb5t G5t)*4';

export const WINTER_DAY = Object.freeze({
  beatsPerMinute: 80,
  barTicks: 32,
  form: Object.freeze(['frost', 'icicles', 'wind', 'stamping', 'hearth']),
  sections: Object.freeze({
    frost: {
      melody: `
        rw | rw | rw | Bb5e*8 | Bb5e*8 | Ab5e*8 |
        Db5e*8 | Eb5e*8 | D5e*8 | Eb5e*8 | D5e*8`,
      bass: `
        F3e*8 | F3e*8 | F3e*8 | F3e*8 | E3e*8 | F3e*8 |
        F3e*8 | F3e*8 | F3e*8 | F#3e*8 | G3e*4 G2e*4`,
      chords: 'Fm | Gdim | Gdim | Gdim | Edim7 | Fm | Bbm | F7 | G7 | F#dim7 | Gsus4 G',
      figure: Figure.CHATTER,
      beat: Beat.TREAD,
      timbre: Timbre.THIN,
      level: 0.75,
    },
    icicles: {
      melody: `
        ${ICICLES} | (C5t G4t C5t Eb5t)*4 C4h |
        rh ${HIGH_ICICLES} | ${HIGH_FALL} | Eb4h rh`,
      bass: 'C3q rh. | rh C3e*4 | C3e*4 C3q rq | rw | C3e*8',
      chords: 'Cm | Cm | Cm | Cm | Cm',
      figure: Figure.REST,
      beat: Beat.NONE,
      timbre: Timbre.THIN,
      level: 0.8,
    },
    wind: {
      melody: 'Db5e*4 E5e*4 | F5s F4s*15 | F4s*16 | F4s*8 E4s G5t*6 G5s*4',
      bass: 'rw | F3e*8 | Eb3e*4 D3e*4 | Db3e*4 C3q rq',
      chords: 'Edim7 | Fm | Fm Dm7b5 | Db C7',
      figure: Figure.CHATTER,
      beat: Beat.SHIVER,
    },
    stamping: {
      melody: `
        (Ab5s C5s)*4 ${stamp('Db5')} | (G5s Db5s)*4 ${stamp('C5')} |
        (F5s C5s)*4 ${stamp('Bb4')} | (E5s Bb4s)*4 (Ab5s C5s)*4 |
        ${stamp('Db5')} (G5s Db5s)*4 | ${stamp('C5')} (F5s C5s)*4`,
      bass: `
        (F3s F2s)*4 Bb2q rq | (Eb3s Eb2s)*4 Ab2q rq |
        (Db3s Db2s)*4 G2q rq | (C3s C2s)*4 (F3s F2s)*4 |
        Bb2q rq (Eb3s Eb2s)*4 | Ab2q rq (Db3s Db2s)*4`,
      chords: 'Fm Bbm | Eb7 Ab | Db Gdim | C7 Fm | Bbm Eb7 | Ab Db',
      figure: Figure.GALLOP,
      beat: Beat.DANCE,
    },
    hearth: {
      melody: `
        ${stamp('Bb4')} (E5t G5t Bb5t G5t)*4 | ${stamp('Ab5')} ${stamp('G5')} |
        ${stamp('G5')} F5s Ab4t*6 Ab4s*4 | ${stamp('G4')} ${stamp('G4')} | F4w`,
      bass: `
        G2q rq (C4s C3s)*4 | ${stamp('F3')} ${stamp('Bb2')} |
        ${stamp('C3')} ${stamp('F3')} | ${stamp('Bb2')} ${stamp('C3')} | F3h F2h`,
      chords: 'Gdim C7 | Fm Gm7b5 | C7 Fm | Gm7b5 C7 | Fm',
      figure: Figure.GALLOP,
      beat: Beat.WALK,
    },
  }),
});
