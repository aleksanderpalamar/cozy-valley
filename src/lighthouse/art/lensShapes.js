import { block, put } from '../../library/art/brushes.js';
import { CENTER, GROUND } from './canvasSize.js';
import { disc } from './raster.js';

const MIDDLE = GROUND - 41;
const COLD = Object.freeze({ light: 'w', glass: 's', shade: 'u', heart: 'n' });
const WARM = Object.freeze({ light: 'w', glass: 'p', shade: 'y', heart: 'w' });

const prism = ({ light, glass, shade, heart }) => ({ x, y, reach }) => {
  if (reach < 0.34) return heart;
  if (reach < 0.42) return 'b';
  if (Math.abs(x) === 13 || reach > 0.94) return 'o';
  const band = (y + 40) % 6;
  if (band === 0) return shade;
  if (x < -8 && band < 3) return light;
  return x > 8 ? shade : glass;
};

const pedestal = () => [
  disc(CENTER, GROUND - 5, 28, 4, ({ y }) => (y < 0 ? 'a' : 'n')),
  disc(CENTER, GROUND - 8, 24, 4, ({ y }) => (y < 0 ? 'h' : 'a')),
  block(CENTER - 11, GROUND - 17, 23, 9, 'o'),
  block(CENTER - 11, GROUND - 17, 4, 9, 'y'),
  block(CENTER + 7, GROUND - 17, 5, 9, 'd'),
  block(CENTER - 15, GROUND - 19, 31, 3, 'y'),
  block(CENTER - 15, GROUND - 17, 31, 1, 'd'),
];

const crown = () => [
  block(CENTER - 9, MIDDLE - 27, 19, 3, 'y'),
  block(CENTER - 9, MIDDLE - 25, 19, 1, 'd'),
  put(['..y..', '.yyy.', '.yod.'], CENTER - 2, MIDDLE - 30),
];

const CRYSTAL = Object.freeze(['..w..', '.wss.', '.wsu.', 'wssuu', 'wssuu', '.ssu.', '.suu.']);
const SMALL_CRYSTAL = Object.freeze(['.w.', 'wsu', 'wsu', 'ssu']);
const WICK = Object.freeze(['.a.', 'yyd', 'yod', 'yod']);
const FLAMES = Object.freeze([
  Object.freeze(['..y..', '.yy..', '.ywy.', 'yywyy', '.ooo.']),
  Object.freeze(['..y..', '..yy.', '.ywy.', 'yywyy', '.ooo.']),
]);
const CRACK = Object.freeze([
  '....k..', '...k...', '...kk..', '....k..', '...k...', '..k....', '..kk...', '....k..', '.....k.', '....k..',
]);

const heartOf = (state) => {
  if (state === 0) return [put(CRYSTAL, CENTER - 2, MIDDLE - 3)];
  if (state === 1) return [put(SMALL_CRYSTAL, CENTER + 1, MIDDLE - 1), put(WICK, CENTER - 4, MIDDLE - 1)];
  return [put(FLAMES[state - 2], CENTER - 4, MIDDLE - 3), put(SMALL_CRYSTAL, CENTER + 2, MIDDLE)];
};

const greatLens = (state) => [
  ...pedestal(),
  disc(CENTER, MIDDLE, 19, 24, prism(state < 2 ? COLD : WARM)),
  ...heartOf(state),
  ...(state === 0 ? [put(CRACK, CENTER - 16, MIDDLE - 13), put(CRACK, CENTER - 13, MIDDLE - 4)] : []),
  ...crown(),
];

const darkLantern = () => [
  block(CENTER - 11, GROUND - 16, 23, 16, 'n'),
  block(CENTER - 11, GROUND - 16, 23, 3, 'm'),
  block(CENTER - 11, GROUND - 13, 3, 13, 'u'),
  block(CENTER - 5, GROUND - 16, 1, 16, 'k'),
  block(CENTER + 2, GROUND - 16, 1, 16, 'k'),
  block(CENTER + 8, GROUND - 16, 1, 16, 'k'),
  put(['.s.', 'wsu', 'wsu', 'ssu', '.u.'], CENTER - 3, GROUND - 9),
];

export const LENS_SHAPES = Object.freeze({ 'great-lens': greatLens, 'dark-lantern': darkLantern });
