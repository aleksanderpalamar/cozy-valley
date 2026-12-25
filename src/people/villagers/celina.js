import { COLLAR, DRESS } from '../parts/clothes.js';
import { GLASSES, GLASSES_SIDE } from '../parts/faces.js';
import { BOB } from '../parts/hair/bob.js';
import { PENCIL_KNOT } from '../parts/hats.js';
import { CHEEKS, SIDE_CHEEK, SIDE_SMILE, SMILE } from '../parts/head.js';
import { move, part } from '../pixelGrid.js';
import { createVillager } from './createVillager.js';

const SILVER_LOCK = part(18, 8, ['W..', 'WW.', '.W.', '.WW', '..W', '..W', '..W']);
const BROOCH = part(13, 23, ['GG', 'OO']);
const BOOK = part(14, 25, ['7777', '79B7', '7997', '7777']);

export const CELINA = Object.freeze({
  skin: 'rosy',
  hair: 'black',
  inks: Object.freeze({
    t: '#1f4a55',
    u: '#2f7077',
    v: '#4f9a97',
    1: '#1f4a55',
    2: '#2f7077',
    3: '#4f9a97',
    7: '#7a2c35',
    8: '#a23c55',
    9: '#cf6a78',
    x: '#a97b4a',
    y: '#f0dcb4',
    z: '#fff5da',
    G: '#f3bb5d',
    O: '#c0643a',
    W: '#bcc3d0',
  }),
  person: createVillager({
    front: {
      behind: [PENCIL_KNOT],
      torso: [DRESS],
      face: [CHEEKS, SMILE],
      hair: [...BOB.front, SILVER_LOCK, GLASSES],
      over: [COLLAR, BROOCH],
    },
    side: {
      behind: [move(PENCIL_KNOT, -4, 1)],
      torso: [DRESS, BOOK],
      face: [SIDE_CHEEK, SIDE_SMILE],
      hair: [...BOB.side, GLASSES_SIDE],
      over: [COLLAR],
    },
    back: { torso: [DRESS], over: [COLLAR], hair: [...BOB.back, PENCIL_KNOT] },
  }),
});
