import { APRON, APRON_BACK, APRON_SIDE, WIDE_SHIRT } from '../parts/clothes.js';
import { BROWS, MOUSTACHE, MOUSTACHE_SIDE } from '../parts/faces.js';
import { SHORT } from '../parts/hair/short.js';
import { CAP, CAP_MUSHROOM, CAP_SIDE } from '../parts/hats.js';
import { CHEEKS, SIDE_CHEEK } from '../parts/head.js';
import { move } from '../pixelGrid.js';
import { createVillager } from './createVillager.js';

export const BENTO = Object.freeze({
  skin: 'tan',
  hair: 'coffee',
  inks: Object.freeze({
    t: '#a85a34',
    u: '#e08b4c',
    v: '#f3b266',
    1: '#3b6b45',
    2: '#5a9a52',
    3: '#7fbf5f',
    4: '#2f5a3c',
    5: '#4f8f4c',
    6: '#86bf62',
    M: '#c94c50',
    W: '#fff5da',
  }),
  person: createVillager({
    reach: 1,
    front: {
      torso: [WIDE_SHIRT, APRON],
      face: [CHEEKS, BROWS, MOUSTACHE],
      hair: [...SHORT.front, CAP, CAP_MUSHROOM],
    },
    side: {
      torso: [WIDE_SHIRT, APRON_SIDE],
      face: [SIDE_CHEEK, MOUSTACHE_SIDE],
      hair: [...SHORT.side, CAP_SIDE, move(CAP_MUSHROOM, -5)],
    },
    back: { torso: [WIDE_SHIRT, APRON_BACK], hair: [...SHORT.back, CAP, move(CAP_MUSHROOM, -9)] },
  }),
});
