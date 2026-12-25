import { APRON, APRON_BACK, APRON_SIDE, DRESS } from '../parts/clothes.js';
import { CURLY } from '../parts/hair/curly.js';
import { FLOWERS } from '../parts/hats.js';
import { CHEEKS, SIDE_CHEEK, SIDE_SMILE, SMILE } from '../parts/head.js';
import { dye, move } from '../pixelGrid.js';
import { createVillager } from './createVillager.js';

const GREEN = Object.freeze({ A: '9', B: '8', C: '7' });

export const JASMIM = Object.freeze({
  skin: 'bronze',
  hair: 'coffee',
  inks: Object.freeze({
    t: '#a94655',
    u: '#e2776a',
    v: '#f3a08a',
    1: '#a94655',
    2: '#e2776a',
    3: '#f3a08a',
    7: '#35663c',
    8: '#5a9a4c',
    9: '#8abf57',
    G: '#f3bb5d',
    W: '#fff8e2',
  }),
  person: createVillager({
    front: {
      torso: [DRESS, dye(APRON, GREEN)],
      face: [CHEEKS, SMILE],
      hair: [...CURLY.front, FLOWERS],
    },
    side: {
      torso: [DRESS, dye(APRON_SIDE, GREEN)],
      face: [SIDE_CHEEK, SIDE_SMILE],
      hair: [...CURLY.side, move(FLOWERS, 3)],
    },
    back: {
      torso: [DRESS, dye(APRON_BACK, GREEN)],
      hair: [...CURLY.back, move(FLOWERS, 10)],
    },
  }),
});
