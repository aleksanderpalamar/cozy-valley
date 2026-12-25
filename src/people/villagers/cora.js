import { COAT_OPENING, COLLAR, DRESS } from '../parts/clothes.js';
import { BROWS, WRINKLES } from '../parts/faces.js';
import { BRAIDS } from '../parts/hair/braids.js';
import { SHORT } from '../parts/hair/short.js';
import { RAIN_HAT, RAIN_HAT_SIDE } from '../parts/hats.js';
import { CHEEKS, SIDE_CHEEK, SIDE_SMILE, SMILE } from '../parts/head.js';
import { move } from '../pixelGrid.js';
import { createVillager } from './createVillager.js';

const [PLAIT] = BRAIDS.loose.front;
const BACK_PLAIT = move(PLAIT, 7);

export const CORA = Object.freeze({
  skin: 'tan',
  hair: 'silver',
  inks: Object.freeze({
    t: '#2a3560',
    u: '#3f5a96',
    v: '#6b8cc4',
    1: '#2a3560',
    2: '#3f5a96',
    3: '#6b8cc4',
    4: '#a96f2e',
    5: '#e0a23f',
    6: '#f8d074',
    A: '#fbe08d',
    B: '#f3bb5d',
    C: '#c98a3a',
    x: '#a39a9c',
    y: '#e6ddd0',
    z: '#fffaf0',
  }),
  person: createVillager({
    front: {
      torso: [DRESS, COAT_OPENING],
      face: [WRINKLES, CHEEKS, BROWS, SMILE],
      hair: [...BRAIDS.front, RAIN_HAT],
      over: [COLLAR, PLAIT],
    },
    side: {
      torso: [DRESS],
      face: [SIDE_CHEEK, SIDE_SMILE],
      hair: [...BRAIDS.side, RAIN_HAT_SIDE],
      over: [COLLAR, ...BRAIDS.loose.side],
    },
    back: { torso: [DRESS], over: [COLLAR], hair: [...SHORT.back, BACK_PLAIT, RAIN_HAT] },
  }),
});
