import { compose, outline, part } from '../people/pixelGrid.js';
import { Prop } from '../domain/props.js';
import { Season } from '../domain/time/calendar.js';

const FRAME = Object.freeze({ width: 22, height: 22 });
const OUTLINE = 'K';

const SPROUT = Object.freeze(['L.L', 'MLM', '.D.']);
const YOUNG_SPROUT = Object.freeze(['L.M', '.D.']);

const blade = ([x, height, tip = 'L']) =>
  part(x, FRAME.height - 1 - height, [
    tip,
    ...Array.from({ length: height - 1 }, (_, index) => (index < height / 2 - 1 ? 'M' : 'D')),
  ]);

const curved = ([x, height, side, tip = 'L']) => [
  blade([x, height - 1, 'M']),
  part(x + side, FRAME.height - 1 - height, [tip]),
];

const GRASS = Object.freeze([
  Object.freeze([[4, 4], [6, 6], [7, 4], [9, 5], [11, 7], [12, 4], [14, 6], [16, 4], [17, 5]]),
  Object.freeze([[4, 5], [5, 3], [7, 6], [9, 4], [10, 6], [13, 5], [14, 7], [16, 5], [17, 3]]),
]);

const DENSE = Object.freeze([
  Object.freeze([
    [4, 7, -1], [5, 9, -1], [7, 8, -1], [8, 12, -1, 'A'], [10, 9, 1], [11, 13, 1, 'A'],
    [13, 9, 1], [14, 11, 1, 'A'], [16, 8, 1], [17, 6, 1],
  ]),
  Object.freeze([
    [4, 8, -1], [6, 11, -1, 'A'], [7, 8, -1], [9, 13, -1, 'A'], [10, 9, 1], [12, 10, 1],
    [13, 12, 1, 'A'], [15, 9, 1], [16, 10, 1, 'A'], [17, 6, 1],
  ]),
]);

const FILL = part(4, 16, ['..D.DD.DDD.DD.', '.DDDDDDDDDDDD.', 'DDMDDMDDDMDDDD', '.DDDDDDDDDDDD.']);

const THICKET = Object.freeze([
  Object.freeze([
    '.......LL.........',
    '..LL..LMML..LL....',
    '.LMML.LMMD.LMML...',
    '.LMMDLMMDDLMMDD.L.',
    '..MDLLMMDLMMDDLLML',
    '.LLMMLLMMLLMDLMMMD',
    'LMMMDDLMMMDDLMMMDD',
    'LMMDDLLMMDDLLMMDD.',
    '.MDDLMMMMDLMMMDDD.',
    '.DDLMMMDDLMMMDDDD.',
    '..DDMMDDDDMMDDDD..',
    '...DDDDDDDDDDDD...',
    '.....DD.DD.DD.....',
  ]),
  Object.freeze([
    '..........LL......',
    '...LL.LL.LMML.....',
    '..LMMLMMLLMMD.LL..',
    '.LMMDLMMDLMDDLMML.',
    '.LMDDMMDDLLMLMMMD.',
    'LLMMDLLMMLMMMLMDD.',
    'LMMMDLMMMDDMMLLMD.',
    'LMMDDLMMDDLLMMMMDD',
    '.MDDLLMMDLLMMMDDD.',
    '.DDLMMMDDLMMMDDDD.',
    '..DDMMDDDDMMDDDD..',
    '...DDDDDDDDDDDD...',
    '....DD.DD..DD.....',
  ]),
]);

const drawn = (parts) => compose(FRAME, parts);

const frame = (type, variant, grid) => Object.freeze({ type, name: `${type}-${variant}`, grid });

const SPROUT_PLACES = Object.freeze([
  Object.freeze([[4, 11, SPROUT], [13, 10, YOUNG_SPROUT], [9, 14, SPROUT], [15, 16, SPROUT], [4, 18, YOUNG_SPROUT]]),
  Object.freeze([[6, 10, YOUNG_SPROUT], [13, 11, SPROUT], [4, 15, SPROUT], [11, 17, SPROUT], [16, 17, YOUNG_SPROUT]]),
]);

export const WEED_SHEET = Object.freeze({ frame: FRAME, columns: 8, count: 8 });

export const drawWeeds = () => [
  ...SPROUT_PLACES.map((places, index) =>
    frame(Prop.WEED_SPROUTS, index, drawn(places.map((place) => part(...place)))),
  ),
  ...GRASS.map((blades, index) => frame(Prop.WEED_GRASS, index, drawn(blades.map(blade)))),
  ...DENSE.map((blades, index) =>
    frame(Prop.WEED_DENSE, index, outline(drawn([FILL, ...blades.flatMap(curved)]), OUTLINE)),
  ),
  ...THICKET.map((rows, index) =>
    frame(Prop.WEED_THICKET, index, outline(drawn([part(2, 7, rows)]), OUTLINE)),
  ),
];

const palette = (K, D, M, L, A) => Object.freeze({ K, D, M, L, A });

const PALETTES = Object.freeze({
  [Season.SPRING]: palette('#24483c', '#3b7a3f', '#66a845', '#a8d65c', '#f2e6a0'),
  [Season.SUMMER]: palette('#2a4a2c', '#4a8a34', '#80b83c', '#c8e060', '#f6d878'),
  [Season.AUTUMN]: palette('#5a3826', '#8f5f2c', '#c08c3a', '#e6be62', '#f6e2a8'),
  [Season.WINTER]: palette('#4e6484', '#7d9abd', '#b4cde2', '#eef6ff', '#fffaf0'),
});

export const weedPalette = (season) => PALETTES[season];
