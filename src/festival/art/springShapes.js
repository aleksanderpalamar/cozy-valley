import { block } from '../../library/art/brushes.js';
import { part } from '../../people/pixelGrid.js';
import { CENTER, GROUND } from './festiveFrame.js';
import { basket, clothTable, woodTable } from './furnitureShapes.js';

const LEFT = CENTER - 16;

const bloom = (x, y, ink, heart = 'y') => part(x, y, [`.${ink}.`, `${ink}${heart}${ink}`, `.${ink}.`]);
const stem = (x, y, height) => block(x, y, 1, height, 'g');
const leaf = (x, y) => part(x, y, ['l.l', '.g.']);

const vase = (x, y) => part(x, y, ['.uuuu.', 'uussuu', 'usuuun', 'uuuunn', '.unnn.']);

const flowerVase = () => [
  part(18, 25, ['....l..g..l....', '.l.lglglglg.l..', '.glglgtlglglgl.', '..gtglglgtlgt..', '..tglgtglgltg..', '...gtglgtglt...', '...tgtgtgtgt...', '....gtgtgtg....', '....tgtgtgt....']),
  bloom(19, 23, 'i'),
  bloom(23, 19, 'y', 'o'),
  bloom(27, 22, 'w'),
  bloom(30, 25, 'v'),
  part(CENTER - 6, GROUND - 12, [
    '.oooooooooo.',
    'oooooooooood',
    '.obbooooodd.',
    '.oboooooodd.',
    '.ooooooooed.',
    '..oooooood..',
    '..ooooodde..',
    '...ooddde...',
    '...eeeeee...',
  ]),
];

const arrangementTable = () => [
  ...clothTable(LEFT, 32, { light: 'w', shade: 'p', hem: 'i' }),
  vase(LEFT + 13, 24),
  stem(LEFT + 15, 18, 6),
  stem(LEFT + 17, 20, 4),
  bloom(LEFT + 13, 15, 'i'),
  bloom(LEFT + 17, 17, 'y', 'o'),
  ...basket(LEFT + 1, 22, [
    { x: 1, y: 0, rows: ['.i..y..', 'iyi.oyo', '.i..y..'] },
  ]),
  ...basket(LEFT + 22, 22, [
    { x: 1, y: 0, rows: ['.v..w..', 'vyvwyw.', '.v..w..'] },
  ]),
];

const packet = (x, y, ink) => part(x, y, ['pppp', `p${ink}${ink}p`, `p${ink}${ink}p`, 'pppp']);

const seedTable = () => [
  ...woodTable(LEFT, 32),
  part(LEFT + 2, 24, ['ddddddddd', 'dpdydbdpd', 'dydpdydbd', 'ddddddddd']),
  packet(LEFT + 13, 26, 'o'),
  packet(LEFT + 18, 27, 'r'),
  part(LEFT + 24, 22, ['.l.l..', '..g.l.', '.bgbb.', '.oood.', '.oodd.']),
  part(LEFT + 12, 36, ['pppppppp', 'pddpdddp', 'pppppppp']),
];

const planter = [
  block(LEFT, 33, 32, 6, 'e'),
  block(LEFT + 1, 34, 30, 3, 'd'),
  block(LEFT, 38, 32, 7, 'b'),
  block(LEFT, 41, 32, 1, 'd'),
  block(LEFT, 44, 32, 1, 'e'),
  ...[0, 15, 30].map((x) => block(LEFT + x, 38, 2, 7, 'd')),
];

const sprout = (x, y) => part(x, y, ['l.l', '.g.', '.g.']);

const communityBed = () => [...planter, sprout(LEFT + 5, 31), sprout(LEFT + 23, 32)];

const plantedBed = () => [
  ...planter,
  ...[3, 9, 15, 21, 27].flatMap((x, index) => [
    stem(LEFT + x + 1, 29 + (index % 2) * 2, 6 - (index % 2)),
    leaf(LEFT + x, 32),
    bloom(LEFT + x, 27 + (index % 2) * 2, 'iywvo'[index], index === 1 ? 'o' : 'y'),
  ]),
];

const petals = () => [
  part(19, 38, ['ii.', '.i.']),
  part(27, 36, ['ww', 'w.']),
  part(31, 41, ['.i', 'ii']),
  part(23, 43, ['yy']),
];

export const SPRING_SHAPES = Object.freeze({
  'arrangement-table': arrangementTable,
  'seed-table': seedTable,
  'community-bed': communityBed,
  'planted-bed': plantedBed,
  'flower-vase': flowerVase,
  petals,
});
