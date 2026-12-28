import { block } from '../../library/art/brushes.js';
import { compose, outline, part } from '../../people/pixelGrid.js';
import { FESTIVE_FRAME } from '../art/festiveFrame.js';
import { HANGING_SHAPES } from '../art/hangingShapes.js';
import { WINTER_SHAPES } from '../art/winterShapes.js';

export const STAGE_SIZE = Object.freeze({ width: 208, height: 124 });
export const STAGE_CENTER = Object.freeze({ x: 104, y: 88 });

const HORIZON = 50;
const STARS = Object.freeze([[8, 6], [27, 14], [50, 5], [76, 16], [98, 7], [121, 13], [149, 5], [170, 15], [195, 8], [203, 24], [4, 27]]);
const FLAKES = Object.freeze([[14, 66], [40, 110], [71, 58], [96, 118], [132, 62], [160, 112], [188, 74], [24, 90], [178, 98]]);

const house = (x, y, width, wall, roof) => [
  block(x, y, width, HORIZON - y + 4, wall),
  part(x - 2, y - 8, Array.from({ length: 8 }, (_, line) => {
    const inset = 7 - line;
    return '.'.repeat(inset) + roof.repeat(width + 4 - 2 * inset) + '.'.repeat(inset);
  })),
  part(x + 3, y - 9, ['w'.repeat(width - 6)]),
  block(x + 6, y + 6, 6, 7, 'y'),
  block(x + width - 12, y + 6, 6, 7, 'y'),
];

const SCENERY = Object.freeze([
  block(0, 0, STAGE_SIZE.width, HORIZON, 'm'),
  ...STARS.map(([x, y]) => block(x, y, 1, 1, 'w')),
  ...house(10, 28, 40, 'd', 'r'),
  ...house(82, 24, 46, 'b', 't'),
  ...house(158, 28, 40, 'd', 'v'),
  block(0, HORIZON, STAGE_SIZE.width, STAGE_SIZE.height - HORIZON, 'h'),
  block(0, HORIZON, STAGE_SIZE.width, 3, 'w'),
  ...FLAKES.map(([x, y]) => part(x, y, ['ww.', '.ww'])),
  part(36, 70, Array.from({ length: 40 }, (_, line) => {
    const reach = Math.round(68 * Math.sqrt(1 - ((line - 19.5) / 20) ** 2));
    return '.'.repeat(68 - reach) + 'p'.repeat(2 * reach) + '.'.repeat(68 - reach);
  })),
]);

export const drawScenery = () => compose(STAGE_SIZE, SCENERY);

const drawProp = (shape, tick) => outline(compose(FESTIVE_FRAME, shape(tick)), 'k');

export const drawFire = (tick) => drawProp(WINTER_SHAPES['dance-fire'], tick);

export const drawLights = (tick) => drawProp(HANGING_SHAPES['light-string'], tick);
