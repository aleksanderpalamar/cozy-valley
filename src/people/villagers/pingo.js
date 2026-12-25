import { SHIRT } from '../parts/body.js';
import { STRIPES } from '../parts/clothes.js';
import { GRIN, GRIN_SIDE } from '../parts/faces.js';
import { SHORT } from '../parts/hair/short.js';
import { BANDANA, BANDANA_BACK, BANDANA_SIDE } from '../parts/hats.js';
import { CHEEKS, SIDE_CHEEK } from '../parts/head.js';
import { part, shorten } from '../pixelGrid.js';
import { createVillager } from './createVillager.js';

const HEIGHT_DROP = 4;
const SHIRT_TINY = shorten(SHIRT, HEIGHT_DROP);
const STRIPE = part(9, 27, STRIPES.rows.slice(0, 1));
const FRONT_LOCK = part(11, 11, ['.eee....', '..ed....']);

export const PINGO = Object.freeze({
  skin: 'tan',
  hair: 'chestnut',
  inks: Object.freeze({
    t: '#8f3548',
    u: '#d95f5c',
    v: '#ee8a79',
    1: '#8f3548',
    2: '#d95f5c',
    3: '#ee8a79',
    4: '#2a3560',
    5: '#3f5a96',
    6: '#6b8cc4',
    x: '#d8c6b0',
    z: '#fff8e2',
  }),
  person: createVillager({
    drop: HEIGHT_DROP,
    front: {
      torso: [SHIRT_TINY, STRIPE],
      face: [CHEEKS, GRIN],
      hair: [...SHORT.front, BANDANA, FRONT_LOCK],
    },
    side: {
      torso: [SHIRT_TINY, STRIPE],
      face: [SIDE_CHEEK, GRIN_SIDE],
      hair: [...SHORT.side, BANDANA_SIDE],
    },
    back: { torso: [SHIRT_TINY, STRIPE], hair: [...SHORT.back, BANDANA_BACK] },
  }),
});
