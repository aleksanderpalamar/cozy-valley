import { block, put } from '../../library/art/brushes.js';
import { CENTER, GROUND } from './canvasSize.js';

const TOWER_STEPS = 9;
const HOUSE_STEPS = 6;
const RISE = 5;
const WIDTH = 27;
const NARROWING = 0.9;
const BEND = 5;
const MISSING = Object.freeze([1, 2, 4, 6]);

const stepAt = (index) => {
  const progress = index / TOWER_STEPS;
  const width = Math.round(WIDTH - index * NARROWING);
  const bend = Math.round(BEND * Math.sin(progress * Math.PI) - progress * 2);
  return { x: CENTER - Math.floor(width / 2) + bend, y: GROUND - 6 - index * RISE, width };
};

const drawStep = ({ x, y, width }) => [
  block(x, y, width, 2, 'y'),
  block(x, y, 3, 2, 'w'),
  block(x, y + 2, width, 1, 'b'),
  block(x, y + 3, width, 3, 'd'),
];

const drawGap = ({ x, y, width }, index) => [
  block(x, y, width, 6, 'm'),
  block(x, y, 3 + (index % 3) * 2, 2, 'b'),
  block(x + width - 4 - (index % 2) * 3, y + 1, 4 + (index % 2) * 3, 2, 'd'),
];

const drawRails = ({ x, y, width }) => [
  block(x - 2, y - 9, 2, 15, 'a'),
  block(x - 2, y - 10, 2, 2, 'h'),
  block(x + width, y - 9, 2, 15, 'a'),
  block(x + width, y - 10, 2, 2, 'h'),
];

const climb = (count, isBroken) => {
  const doorway = GROUND - count * RISE - 17;
  const steps = Array.from({ length: count }, (_, index) => stepAt(index));
  const isGap = (index) => isBroken && MISSING.includes(index);
  return [
    block(CENTER - 12, doorway, 23, 18, 'd'),
    block(CENTER - 10, doorway + 2, 19, 18, 'm'),
    ...steps.toReversed().flatMap((step, order) => {
      const index = count - 1 - order;
      return [...drawRails(step), ...(isGap(index) ? drawGap(step, index) : drawStep(step))];
    }),
  ];
};

const spiralStairs = (state) => climb(TOWER_STEPS, state === 0);

const houseStairs = () => climb(HOUSE_STEPS, false);

const floorHatch = () => [
  block(CENTER - 15, GROUND - 24, 30, 24, 'd'),
  block(CENTER - 14, GROUND - 23, 28, 1, 'b'),
  block(CENTER - 12, GROUND - 20, 24, 17, 'm'),
  block(CENTER - 10, GROUND - 18, 20, 3, 'e'),
  block(CENTER - 10, GROUND - 14, 20, 3, 'd'),
  block(CENTER - 10, GROUND - 10, 20, 3, 'b'),
  block(CENTER - 10, GROUND - 6, 20, 3, 'y'),
  block(CENTER - 15, GROUND - 36, 2, 34, 'a'),
  block(CENTER + 13, GROUND - 36, 2, 34, 'a'),
  block(CENTER - 15, GROUND - 37, 30, 2, 'h'),
];

const looseSteps = (state) =>
  state === 0
    ? [
        put(['.......bbb....', '....bbbyyb....', '..bbyyybb.....', '.byybbb..ee...', '.bbb...eebb...'], CENTER - 7, GROUND - 14),
        block(CENTER - 7, GROUND - 9, 14, 3, 'b'),
        block(CENTER - 7, GROUND - 9, 14, 1, 'y'),
        block(CENTER - 6, GROUND - 6, 13, 3, 'd'),
        block(CENTER - 6, GROUND - 6, 13, 1, 'b'),
        block(CENTER - 7, GROUND - 3, 12, 3, 'e'),
        block(CENTER - 7, GROUND - 3, 12, 1, 'd'),
      ]
    : [
        block(CENTER - 7, GROUND - 7, 14, 3, 'b'),
        block(CENTER - 7, GROUND - 7, 14, 1, 'y'),
        block(CENTER - 7, GROUND - 3, 14, 3, 'd'),
        block(CENTER - 7, GROUND - 3, 14, 1, 'b'),
        put(['.dd.', 'ddd.', '.dd.', '.ddd'], CENTER - 2, GROUND - 11),
      ];

export const STAIR_SHAPES = Object.freeze({
  'spiral-stairs': spiralStairs,
  'house-stairs': houseStairs,
  'floor-hatch': floorHatch,
  'loose-steps': looseSteps,
});
