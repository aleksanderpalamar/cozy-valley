import { BAG_BACK, BAG_SIDE, BIB, STRAP } from '../parts/clothes.js';
import { SHIRT } from '../parts/body.js';
import { FRECKLES, GRIN } from '../parts/faces.js';
import { SHORT } from '../parts/hair/short.js';
import { ACORN_HAT, ACORN_STEM } from '../parts/hats.js';
import { SIDE_CHEEK, SIDE_SMILE } from '../parts/head.js';
import { SCARF, SCARF_KNOT } from '../parts/scarf.js';
import { dye, move, shorten } from '../pixelGrid.js';
import { createVillager } from './createVillager.js';

const HEIGHT_DROP = 2;
const OVERALLS = Object.freeze({ 7: 't', 8: 'u', 9: 't' });
const low = (piece) => move(piece, 0, HEIGHT_DROP);
const SHIRT_SHORT = shorten(SHIRT, HEIGHT_DROP);
const HAT = [ACORN_STEM, ACORN_HAT];

export const TICO = Object.freeze({
  skin: 'golden',
  hair: 'chestnut',
  inks: Object.freeze({
    t: '#28526b',
    u: '#3d80b0',
    v: '#56a5c6',
    1: '#c98f4c',
    2: '#f3dcae',
    3: '#fff5da',
    4: '#6b4236',
    5: '#a9744a',
    6: '#d3a066',
    7: '#7a2c35',
    8: '#c94c50',
    9: '#e8746a',
    x: '#c0643a',
    y: '#f3bb5d',
    z: '#fbe08d',
    G: '#f3bb5d',
    H: '#c0643a',
    J: '#f3b266',
  }),
  person: createVillager({
    drop: HEIGHT_DROP,
    front: {
      torso: [SHIRT_SHORT, dye(shorten(BIB, HEIGHT_DROP), OVERALLS), low(STRAP)],
      face: [FRECKLES, GRIN],
      hair: [...SHORT.front, ...HAT],
      over: [low(SCARF)],
    },
    side: {
      torso: [SHIRT_SHORT, low(BAG_SIDE)],
      face: [SIDE_CHEEK, SIDE_SMILE],
      hair: [...SHORT.side, ...HAT],
      over: [low(SCARF), low(SCARF_KNOT)],
    },
    back: {
      torso: [SHIRT_SHORT, low(BAG_BACK)],
      over: [low(SCARF)],
      hair: [...SHORT.back, ...HAT],
    },
  }),
});
