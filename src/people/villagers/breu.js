import { COLLAR, WIDE_SHIRT } from '../parts/clothes.js';
import {
  BROWS,
  LONG_MOUSTACHE,
  LONG_MOUSTACHE_SIDE,
  SMOKED_GLASSES,
  SMOKED_GLASSES_SIDE,
} from '../parts/faces.js';
import { BOB } from '../parts/hair/bob.js';
import { SHORT } from '../parts/hair/short.js';
import { HELMET, LAMP, LAMP_SIDE } from '../parts/hats.js';
import { CHEEKS, SIDE_CHEEK } from '../parts/head.js';
import { part } from '../pixelGrid.js';
import { createVillager } from './createVillager.js';

const BUTTONS = part(13, 24, ['GG', '..', 'GG', '..', 'GG']);

export const BREU = Object.freeze({
  skin: 'rosy',
  hair: 'black',
  inks: Object.freeze({
    d: '#55506b',
    e: '#817c98',
    f: '#aeaabf',
    t: '#473163',
    u: '#6d4f96',
    v: '#9474bd',
    1: '#473163',
    2: '#6d4f96',
    3: '#9474bd',
    4: '#6f5526',
    5: '#b8953f',
    6: '#e3c86c',
    7: '#5b5470',
    8: '#8fd3e8',
    9: '#ffffff',
    x: '#473163',
    y: '#9474bd',
    z: '#b79bd8',
    G: '#f3bb5d',
    K: '#3f3a5c',
    L: '#c9eef5',
  }),
  person: createVillager({
    reach: 1,
    front: {
      torso: [WIDE_SHIRT, BUTTONS],
      face: [CHEEKS, BROWS, LONG_MOUSTACHE],
      hair: [...SHORT.front, SMOKED_GLASSES, HELMET, LAMP],
      over: [COLLAR],
    },
    side: {
      torso: [WIDE_SHIRT],
      face: [SIDE_CHEEK, LONG_MOUSTACHE_SIDE],
      hair: [...SHORT.side, SMOKED_GLASSES_SIDE, HELMET, LAMP_SIDE],
      over: [COLLAR],
    },
    back: { torso: [WIDE_SHIRT], over: [COLLAR], hair: [...BOB.back, HELMET] },
  }),
});
