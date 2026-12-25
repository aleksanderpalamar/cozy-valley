import { APRON, APRON_SIDE, DRESS, SHAWL, SHAWL_BACK, SHAWL_SIDE } from '../parts/clothes.js';
import { GLASSES, GLASSES_SIDE } from '../parts/faces.js';
import { BUN } from '../parts/hair/bun.js';
import { BERRIES } from '../parts/hats.js';
import { CHEEKS, SIDE_CHEEK, SIDE_SMILE, SMILE } from '../parts/head.js';
import { move } from '../pixelGrid.js';
import { createVillager } from './createVillager.js';

export const AMORA = Object.freeze({
  skin: 'brown',
  hair: 'silver',
  inks: Object.freeze({
    t: '#5a2f55',
    u: '#8b4672',
    v: '#a9628c',
    1: '#5a2f55',
    2: '#8b4672',
    3: '#a9628c',
    x: '#8a2f55',
    y: '#c4557f',
    z: '#e38aa5',
    G: '#f3bb5d',
    H: '#3f8049',
    J: '#8abf57',
    N: '#4b2a5c',
    O: '#8a5aa6',
  }),
  person: createVillager({
    front: {
      behind: BUN.behind,
      torso: [DRESS, APRON],
      face: [CHEEKS, SMILE],
      hair: [...BUN.front, GLASSES, BERRIES],
      over: [SHAWL],
    },
    side: {
      behind: BUN.sideBehind,
      torso: [DRESS, APRON_SIDE],
      face: [SIDE_CHEEK, SIDE_SMILE],
      hair: [...BUN.side, GLASSES_SIDE, move(BERRIES, -7, 1)],
      over: [SHAWL_SIDE],
    },
    back: { torso: [DRESS], over: [SHAWL_BACK], hair: [...BUN.back, move(BERRIES, -12)] },
  }),
});
