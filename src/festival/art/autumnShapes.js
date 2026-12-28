import { part } from '../../people/pixelGrid.js';
import { CENTER } from './festiveFrame.js';
import { basket, clothTable, woodTable } from './furnitureShapes.js';

const LEFT = CENTER - 16;

const PUMPKIN = Object.freeze(['....g....', '...gd....', '.ooyooyo.', 'oyooyooyo', 'oyooyooyd', 'oyooyoodd', '.oooood..']);
const SMALL_PUMPKIN = Object.freeze(['..g..', '.oyo.', 'oyoyd', '.odd.']);
const TURNIP = Object.freeze(['l.l.', '.g..', '.ww.', 'wwii', '.ii.']);
const KALE = Object.freeze(['.ll.', 'lgll', 'glgt', '.gt.']);

const inside = (rows, x, y = -1) => ({ x, y, rows });

const pumpkinHeap = () => [part(17, 37, PUMPKIN), part(26, 38, PUMPKIN), part(22, 31, PUMPKIN)];

const leafPile = () => [
  part(16, 38, [
    '......o..y......',
    '...oo.oooy.r....',
    '..oyoorroyyrr...',
    '.ooryyoorroyyo..',
    'rroyoorryooroyd.',
    '.doorddooyddod..',
  ]),
];

const fairTable = () => [
  ...clothTable(LEFT, 32, { light: 'o', shade: 'r', hem: 'y' }),
  ...[1, 12, 23].flatMap((x) => basket(LEFT + x - 1, 21)),
];

const fullBaskets = () => [
  ...clothTable(LEFT, 32, { light: 'o', shade: 'r', hem: 'y' }),
  ...basket(LEFT, 22, [inside(TURNIP, 1), inside(KALE, 4)]),
  ...basket(LEFT + 11, 22, [inside(KALE, 0), inside(TURNIP, 5)]),
  ...basket(LEFT + 22, 22, [inside(SMALL_PUMPKIN, 0), inside(TURNIP, 5)]),
];

const bowl = (x, y, ink) => part(x, y, [`.${ink.repeat(5)}.`, 'wwwwwww', '.wwppp.', '..ppp..']);

const sharedTable = () => [
  ...woodTable(CENTER - 24, 48),
  part(CENTER - 22, 27, ['r.r.r.r.r.r.r.r.r.r.r.r.r.r.r.r.r.r.r.r.r.r'.replaceAll('.', 'p')]),
  part(CENTER - 22, 23, SMALL_PUMPKIN),
  bowl(CENTER - 15, 25, 'o'),
  part(CENTER - 6, 23, ['..bbbbbb..', '.byybyybb.', 'bbbbbbbbbd', '.dddddddd.']),
  bowl(CENTER + 6, 25, 'g'),
  part(CENTER + 15, 22, ['.uu..', 'uuuu.', 'usuun', 'uuunn', '.nnn.']),
];

export const AUTUMN_SHAPES = Object.freeze({
  'fair-table': fairTable,
  'full-baskets': fullBaskets,
  'shared-table': sharedTable,
  'pumpkin-heap': pumpkinHeap,
  'leaf-pile': leafPile,
});
