import { AnnexProp } from '../../domain/home/residences.js';
import { Season } from '../../domain/time/calendar.js';
import { compose, part } from '../../people/pixelGrid.js';
import { WINDOW, eave, footing, gable, plaster, post, roofSlope, snowCap } from './annexParts.js';

export const ANNEX_FRAME = Object.freeze({ width: 72, height: 96 });

const LEFT = 14;
const BASE = 84;
const WIDTH = 50;
const DROPS = Object.freeze([0, 1, 1, 2, 2, 1, 0, 0, 1, 2, 3, 2, 1]);
const ATTIC = Object.freeze(['.kkkk.', 'kmuumk', 'kunnuk', 'kmnnmk', '.kkkk.']);

const walls = (top) => [
  plaster(LEFT, top, WIDTH, BASE - top),
  post(LEFT, top, BASE - top),
  footing(LEFT, BASE, WIDTH),
];
const windows = (y) => [part(LEFT + 8, y, WINDOW), part(LEFT + 27, y, WINDOW)];

const KITCHEN = Object.freeze([
  ...walls(54),
  ...windows(62),
  roofSlope({ x: 6, y: 18, width: 66, height: 34, lean: 9 }),
  eave(4, 51, 68),
]);

const BEDROOM = Object.freeze([
  ...walls(52),
  post(60, 52, BASE - 52),
  gable({ x: 7, y: 21, half: 32, wall: 24, band: 6 }),
  part(36, 40, ATTIC),
  ...windows(62),
]);

const SNOW = Object.freeze({
  [AnnexProp.KITCHEN]: Object.freeze([snowCap(16, 19, 56, DROPS)]),
  [AnnexProp.BEDROOM]: Object.freeze([
    part(7, 20, Array.from({ length: 33 }, (_, row) => `${'.'.repeat(32 - row)}SN${'.'.repeat(Math.max(0, row * 2 - 3))}${row > 1 ? 'NS' : ''}`)),
  ]),
});

const SHAPES = Object.freeze({ [AnnexProp.KITCHEN]: KITCHEN, [AnnexProp.BEDROOM]: BEDROOM });
const TYPES = Object.freeze(Object.keys(SHAPES));

export const ANNEX_SHEET = Object.freeze({ frame: ANNEX_FRAME, columns: TYPES.length, count: TYPES.length });

export const isAnnex = ({ type }) => type in SHAPES;

export const drawAnnex = (type, season) =>
  compose(ANNEX_FRAME, [...SHAPES[type], ...(season === Season.WINTER ? SNOW[type] : [])]);

export const drawAnnexes = (season) =>
  TYPES.map((type) => ({ type, name: `${type}-0`, grid: drawAnnex(type, season) }));
