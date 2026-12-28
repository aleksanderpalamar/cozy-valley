import { Physique } from '../domain/protagonist/physique.js';
import {
  CROOKED_SMILE,
  JAW,
  LASHES,
  OVERALLS,
  OVERALLS_BACK,
  OVERALLS_SIDE,
  SIDE_JAW,
  SIDE_LASH,
  STURDY_BROWS,
  STURDY_SIDE_BROW,
  WORK_SHIRT,
} from './parts/workwear.js';
import { POCKET, SHIRT } from './parts/body.js';
import { CHEEKS, SIDE_CHEEK, SIDE_SMILE, SMILE } from './parts/head.js';

const PLAIN_SLEEVES = Object.freeze({ reach: 0, inks: Object.freeze({}) });
const ROLLED_SLEEVES = Object.freeze({
  reach: 1,
  inks: Object.freeze({ v: 'S', u: 'Q', t: 'P' }),
});

const view = (torso, face = []) => Object.freeze({ torso, face });

export const BODIES = Object.freeze({
  [Physique.FEMININE]: Object.freeze({
    sleeves: PLAIN_SLEEVES,
    front: view([SHIRT, POCKET], [CHEEKS, SMILE, LASHES]),
    side: view([SHIRT], [SIDE_CHEEK, SIDE_SMILE, SIDE_LASH]),
    back: view([SHIRT]),
  }),
  [Physique.MASCULINE]: Object.freeze({
    sleeves: ROLLED_SLEEVES,
    front: view([WORK_SHIRT, OVERALLS], [JAW, CROOKED_SMILE, STURDY_BROWS]),
    side: view([WORK_SHIRT, OVERALLS_SIDE], [SIDE_JAW, SIDE_SMILE, STURDY_SIDE_BROW]),
    back: view([WORK_SHIRT, OVERALLS_BACK]),
  }),
});
