import { block } from '../../library/art/brushes.js';
import { part } from '../../people/pixelGrid.js';
import { CENTER, GROUND } from './festiveFrame.js';

const LEFT = CENTER - 16;
const LANTERNS = Object.freeze([['y', 'o'], ['i', 'r'], ['s', 'u'], ['l', 'g']]);

const paperLantern = (x, y, [light, shade], isLit) => {
  const heart = isLit ? 'w' : light;
  return part(x, y, [
    '..dd..',
    `.${light.repeat(4)}.`,
    `${light}${light}${heart}${heart}${light}${shade}`,
    `${light}${heart}${heart}${heart}${light}${shade}`,
    `${light}${light}${heart}${light}${shade}${shade}`,
    `.${shade.repeat(4)}.`,
    '..dd..',
  ]);
};

const UNLIT = Object.freeze(['h', 'a']);

const rack = (isLit) => () => [
  block(LEFT + 1, 14, 2, GROUND - 15, 'b'),
  block(LEFT + 29, 14, 2, GROUND - 15, 'b'),
  block(LEFT, 13, 32, 2, 'd'),
  block(LEFT, 29, 32, 2, 'd'),
  ...LANTERNS.flatMap((inks, index) => [
    paperLantern(LEFT + 3 + index * 7, 15, isLit || index % 2 === 0 ? inks : UNLIT, isLit),
    paperLantern(LEFT + 3 + index * 7, 31, isLit || index === 3 ? LANTERNS[3 - index] : UNLIT, isLit),
  ]),
];

const FLAMES = Object.freeze([
  ['....y....', '...yy....', '..yyoy...', '.yoyyoy..', '.oywwyo..', 'ooywwyoo.', '.ooyyoo..'],
  ['.....y...', '....yy...', '...yoyy..', '..yoyyoy.', '..oywwyo.', '.ooywwyoo', '..ooyyoo.'],
]);

const danceFire = (tick) => [
  part(CENTER - 7, 36, ['.bb........bb.', '..bbd....dbb..', '...ddbbbbdd...']),
  part(CENTER - 5, 30, FLAMES[tick]),
  part(CENTER - 9, 39, [
    '..aaa.hhh.aaa.hhh.',
    'hhhaaahhhaaahhhaaa',
    'haaahaaahaaahaaaha',
    '.aaa.aaa.aaa.aaa..',
  ]),
];

const STEAM = Object.freeze([
  ['..h...', '...h..', '..h..h', '.h..h.'],
  ['...h..', '..h..h', '...h..', '..h.h.'],
]);

const soupCauldron = (tick) => [
  part(CENTER - 3, 20, STEAM[tick]),
  part(CENTER - 4, 38, FLAMES[tick].slice(2)),
  part(CENTER - 8, 27, [
    '..aaaaaaaaaaaa..',
    '.aooooyooooooma.',
    '.ayooooooyooooa.',
    'mmmmmmmmmmmmmmmm',
    'mnnammmmmmmmmmmk',
    'mnammmmmmmmmmmkk',
    'mnammmmmmmmmmmkk',
    'mmmmmmmmmmmmmkkk',
    '.mmmmmmmmmmmkkk.',
    '.mmmmmmmmmmkkkk.',
    '..mmmmmmmkkkkk..',
    '...mkk....kkm...',
  ]),
  part(CENTER - 9, 42, ['bb.bbbbbbbbbb.bb.', '.dddddddddddddd..']),
];

const snowLantern = (tick) => [
  part(CENTER - 6, 24, [
    '....dddd....',
    '...dyyyyd...',
    '..dddddddd..',
    '..dyyyyyyd..',
    tick === 0 ? '..dywwwwyd..' : '..dyywwyyd..',
    '..dywwwwyd..',
    '..doywwyod..',
    '..dooyyood..',
    '..dddddddd..',
  ]),
  part(CENTER - 8, 33, [
    '...wwwwwwwwww...',
    '..wwwwwwwwwwhh..',
    '.wwhwwwwwwwwwhh.',
    'wwwwwwhwwwwwhhhh',
    'wwwwwwwwwwhhhhhh',
    '.hhwwwhhhhhhhhh.',
  ]),
];

const cushion = () => [
  part(CENTER - 7, 35, [
    '..rrrrrrrrrr..',
    '.riirrrrrrrrr.',
    'rrirryrryrrrrd',
    'rrrrrryrrrrrdd',
    'rrrryrrryrrrdd',
    '.rrrrrrrrrddd.',
    '..dddddddddd..',
  ]),
];

export const WINTER_SHAPES = Object.freeze({
  'lantern-rack': rack(false),
  'lit-rack': rack(true),
  'soup-cauldron': soupCauldron,
  'dance-fire': danceFire,
  'snow-lantern': snowLantern,
  cushion,
});
