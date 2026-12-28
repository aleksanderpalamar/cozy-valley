import { Neckwear } from '../../domain/protagonist/lookCatalog.js';
import { part } from '../pixelGrid.js';
import { BLOWN_SCARF_KNOT, SCARF, SCARF_END, SCARF_KNOT } from './scarf.js';

const KERCHIEF = part(9, 22, [
  'zyyyyyyyyx',
  '.zyyzyyyx.',
  '..yyyyzx..',
  '...zyyx...',
  '....yx....',
]);

const KERCHIEF_SIDE = part(9, 22, [
  'xyyyyyyyyz',
  '....yyyyz.',
  '.....yzyx.',
  '......yx..',
]);

const KERCHIEF_KNOT = part(6, 22, ['yyx', '.yy', 'yx.']);
const BLOWN_KERCHIEF_KNOT = part(5, 21, ['yy..', '.yyx', 'yyx.']);

const KERCHIEF_BACK = part(9, 22, [
  'yyyyxxyyyx',
  '...yzzx...',
  '...y..x...',
]);

export const NECKWEAR = Object.freeze({
  [Neckwear.NONE]: Object.freeze({ front: [], side: [], windblown: [], back: [] }),
  [Neckwear.NECKERCHIEF]: Object.freeze({
    front: [KERCHIEF],
    side: [KERCHIEF_SIDE, KERCHIEF_KNOT],
    windblown: [KERCHIEF_SIDE, BLOWN_KERCHIEF_KNOT],
    back: [KERCHIEF_BACK],
  }),
  [Neckwear.SCARF]: Object.freeze({
    front: [SCARF, SCARF_END],
    side: [SCARF, SCARF_KNOT],
    windblown: [SCARF, BLOWN_SCARF_KNOT],
    back: [SCARF],
  }),
});
