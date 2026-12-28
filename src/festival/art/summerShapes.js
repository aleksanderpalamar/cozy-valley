import { block } from '../../library/art/brushes.js';
import { part } from '../../people/pixelGrid.js';
import { CENTER } from './festiveFrame.js';
import { woodTable } from './furnitureShapes.js';

const LEFT = CENTER - 24;

const frame = [
  part(LEFT + 1, 30, ['..bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb..']),
  block(LEFT, 31, 48, 14, 'b'),
  block(LEFT + 2, 32, 44, 12, 'p'),
];

const dots = (places) => places.map(([x, y, ink]) => part(LEFT + x, 32 + y, [`${ink}${ink}`, `${ink}${ink}`]));

const HALF_DRAWING = Object.freeze([
  [6, 1, 'i'], [6, 9, 'i'], [11, 3, 'w'], [11, 7, 'w'], [15, 5, 's'], [16, 1, 'w'], [16, 9, 'w'], [20, 3, 's'], [20, 7, 's'],
]);

const MIDDLE = Object.freeze([[23, 1, 'w'], [23, 5, 'i'], [23, 9, 'w']]);
const mirrored = HALF_DRAWING.map(([x, y, ink]) => [46 - x, y, ink]);
const foldLine = [33, 36, 39, 42].map((y) => block(CENTER, y, 1, 1, 'd'));

const sandCanvas = () => [...frame, ...dots(HALF_DRAWING), ...foldLine];
const sandMosaic = () => [...frame, ...dots([...HALF_DRAWING, ...MIDDLE, ...mirrored])];

const sandTray = () => [
  ...woodTable(CENTER - 16, 32),
  block(CENTER - 14, 22, 28, 9, 'b'),
  block(CENTER - 12, 23, 24, 6, 'p'),
  part(CENTER - 9, 24, ['ii.ww.d.....ii', 'ii.ww...ss..ii', '......d.ss....']),
];

const STRIPES = Object.freeze(['w', 'y']);

const awning = Array.from({ length: 12 }, (_, index) => {
  const ink = STRIPES[index % 2];
  const shade = index % 2 === 0 ? 'p' : 'o';
  return part(LEFT + index * 4, 3, [
    ...Array(6).fill(ink.repeat(4)),
    ...Array(2).fill(shade.repeat(4)),
    `.${shade.repeat(2)}.`,
  ]);
});

const melon = (x, y) => part(x, y, ['r......', 'rrr....', 'rkrrr..', 'wrrkrrw', '.wwwww.', '..ggg..']);
const coconut = (x, y) => part(x, y, ['...w..', '.lwwl.', 'llllgg', 'lllggt', '.gggt.']);

const refreshmentStall = () => [
  block(LEFT + 2, 10, 2, 24, 'd'),
  block(LEFT + 44, 10, 2, 24, 'd'),
  ...awning,
  block(LEFT, 30, 48, 5, 'b'),
  block(LEFT, 32, 48, 1, 'd'),
  block(LEFT, 35, 48, 10, 'w'),
  ...[3, 11, 19, 27, 35, 43].map((x) => block(LEFT + x, 35, 3, 10, 's')),
  block(LEFT, 43, 48, 2, 'p'),
  melon(LEFT + 5, 25),
  melon(LEFT + 14, 25),
  coconut(LEFT + 25, 26),
  coconut(LEFT + 32, 26),
  part(LEFT + 40, 26, ['.ww.', 'wwww', 'pppp', 'dddd']),
];

const towel = (light, stripe) => () => [
  block(CENTER - 6, 25, 12, 20, light),
  ...[27, 31, 35, 39, 43].map((y) => block(CENTER - 6, y, 12, 1, stripe)),
  part(CENTER - 5, 26, ['wwwwwwwwww', 'wwwwwwwwww', 'pppppppppp']),
];

export const SUMMER_SHAPES = Object.freeze({
  'sand-canvas': sandCanvas,
  'sand-mosaic': sandMosaic,
  'sand-tray': sandTray,
  'refreshment-stall': refreshmentStall,
  'beach-towel': towel('i', 'r'),
  'striped-towel': towel('s', 'u'),
});
