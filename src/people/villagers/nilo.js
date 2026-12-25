import { BAG_SIDE, BELT, COAT_OPENING, STRAP, WIDE_SHIRT } from '../parts/clothes.js';
import { BEARD, BEARD_SIDE, BROWS } from '../parts/faces.js';
import { SHORT } from '../parts/hair/short.js';
import { BANDANA, BANDANA_BACK, BANDANA_SIDE } from '../parts/hats.js';
import { CHEEKS, SIDE_CHEEK } from '../parts/head.js';
import { createVillager } from './createVillager.js';

export const NILO = Object.freeze({
  skin: 'olive',
  hair: 'black',
  inks: Object.freeze({
    f: '#d9dde4',
    t: '#5f5128',
    u: '#8f7c3c',
    v: '#b8a558',
    1: '#5f5128',
    2: '#8f7c3c',
    3: '#b8a558',
    4: '#8f3548',
    5: '#c94c50',
    6: '#e8746a',
    7: '#5a3730',
    8: '#83543f',
    9: '#a9744a',
    G: '#f3bb5d',
  }),
  person: createVillager({
    reach: 1,
    front: {
      torso: [WIDE_SHIRT, COAT_OPENING, BELT, STRAP],
      face: [CHEEKS, BROWS, BEARD],
      hair: [...SHORT.front, BANDANA],
    },
    side: {
      torso: [WIDE_SHIRT, BELT, BAG_SIDE],
      face: [SIDE_CHEEK, BEARD_SIDE],
      hair: [...SHORT.side, BEARD_SIDE, BANDANA_SIDE],
    },
    back: { torso: [WIDE_SHIRT, BELT, STRAP], hair: [...SHORT.back, BANDANA_BACK] },
  }),
});
