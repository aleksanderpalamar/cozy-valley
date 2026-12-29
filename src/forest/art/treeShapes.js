import { Prop } from '../../domain/props.js';
import { drawClump, drawCrown, drawFronds, drawTrunk } from './foliage.js';
import { drawRows } from './sketch.js';

const FLOOR = 97;
const MIDDLE = 48;

const BROMELIAD = Object.freeze(['.p.p.', 'p.q.p', '.pqp.', '..p..']);
const HANGING_MOSS = Object.freeze(['m.m', 'm.M', 'M.m', '..M']);

const drawLimb = (sketch, { from, to, rise }) => {
  const steps = Math.abs(to - from);
  for (let step = 0; step <= steps; step += 1) {
    const column = from + Math.sign(to - from) * step;
    const row = Math.round(rise.start - (rise.height * step * step) / (steps * steps));
    sketch.dot(column, row, 'n');
    sketch.dot(column, row + 1, 'u');
  }
};

const drawTier = (sketch, { y, reach, seed }) => {
  [-1, 1].forEach((side) => drawLimb(sketch, { from: MIDDLE, to: MIDDLE + side * reach, rise: { start: y + 7, height: 7 } }));
  const tufts = Math.max(3, Math.round(reach / 5));
  for (let index = 0; index < tufts; index += 1) {
    const share = (index / (tufts - 1)) * 2 - 1;
    const lift = Math.abs(share) * 3;
    drawClump(sketch, { x: MIDDLE + share * reach, y: y - lift, rx: 6, ry: 3.6, shade: share * 0.25, seed: seed + index });
  }
};

const araucaria = (tiers) => (sketch) => {
  drawTrunk(sketch, { x: MIDDLE, top: tiers.at(-1).y - 2, bottom: FLOOR, width: 7, flare: 2 });
  tiers.forEach((tier, index) => drawTier(sketch, { ...tier, seed: index * 11 }));
  drawClump(sketch, { x: MIDDLE, y: tiers.at(-1).y - 5, rx: 7, ry: 4, seed: 5 });
};

const broadleaf = ({ clumps, width, top, seed, lean = 0, guests = [] }) => (sketch) => {
  drawTrunk(sketch, { x: MIDDLE, top, bottom: FLOOR, width, flare: Math.ceil(width / 3), lean });
  drawCrown(sketch, clumps, seed);
  guests.forEach(([x, y, rows]) => drawRows(sketch, x, y, rows));
};

const treeFern = ({ height, reach }) => (sketch) => {
  drawTrunk(sketch, { x: MIDDLE, top: FLOOR - height, bottom: FLOOR, width: 6, flare: 1 });
  drawFronds(sketch, { x: MIDDLE, y: FLOOR - height, reach, drop: 7, count: 9 });
};

const ROUND = broadleaf({
  top: 56, width: 7, seed: 20,
  clumps: [[48, 52, 21, 12, 0.35], [36, 46, 13, 11, 0.1], [60, 47, 13, 11, 0.3], [48, 36, 15, 12], [40, 32, 10, 8, -0.1], [56, 41, 9, 7, 0.1]],
  guests: [[44, 66, BROMELIAD]],
});
const TALL = broadleaf({
  top: 48, width: 6, seed: 40, lean: 2,
  clumps: [[50, 46, 16, 10, 0.35], [40, 38, 11, 10, 0.1], [59, 37, 11, 10, 0.3], [50, 24, 13, 12], [46, 19, 8, 7, -0.1], [52, 34, 9, 7, 0.1]],
});
const WIDE = broadleaf({
  top: 60, width: 8, seed: 60, lean: -2,
  clumps: [[46, 56, 24, 9, 0.4], [30, 51, 12, 9, 0.15], [64, 52, 12, 9, 0.35], [46, 44, 18, 11, 0.05], [36, 41, 10, 8, -0.1], [55, 47, 10, 7, 0.15]],
  guests: [[33, 59, HANGING_MOSS], [61, 60, HANGING_MOSS]],
});
const IMBUIA = broadleaf({
  top: 52, width: 13, seed: 80,
  clumps: [[48, 52, 27, 11, 0.45], [28, 46, 13, 11, 0.2], [68, 47, 13, 11, 0.4], [48, 38, 20, 13, 0.1], [36, 30, 13, 10], [60, 31, 12, 10, 0.2], [47, 24, 13, 9, -0.1]],
  guests: [[40, 70, BROMELIAD], [30, 57, HANGING_MOSS], [66, 57, HANGING_MOSS]],
});
const GREAT_IMBUIA = (sketch) => {
  drawTrunk(sketch, { x: MIDDLE, top: 46, bottom: FLOOR, width: 26, flare: 9 });
  drawRows(sketch, 42, 78, ['..eeeeee..', '.eeeeeeee.', 'eeeKKKKeee', 'eeKKKKKKee', 'eKKKKKKKKe', 'eKKKKKKKKe', 'eKKKKKKKKe', 'eKKKKKKKKe', 'eKKKKKKKKe', 'eKKKKKKKKe']);
  drawCrown(sketch, [
    [48, 48, 42, 11, 0.5], [18, 40, 16, 12, 0.25], [78, 41, 16, 12, 0.45], [48, 36, 28, 13, 0.2], [30, 25, 18, 13, 0.05], [66, 26, 18, 13, 0.25], [48, 15, 20, 12], [38, 12, 10, 8, -0.1], [58, 20, 10, 7, 0.1],
  ], 100);
  [[32, 62, BROMELIAD], [60, 66, BROMELIAD], [20, 51, HANGING_MOSS], [74, 52, HANGING_MOSS], [48, 58, HANGING_MOSS]].forEach(([x, y, rows]) => drawRows(sketch, x, y, rows));
};

export const TREE_SHAPES = Object.freeze({
  [Prop.ARAUCARIA]: [
    araucaria([{ y: 40, reach: 18 }, { y: 27, reach: 26 }, { y: 16, reach: 30 }]),
    araucaria([{ y: 46, reach: 13 }, { y: 36, reach: 20 }, { y: 27, reach: 23 }]),
  ],
  [Prop.CANOPY_TREE]: [ROUND, TALL, WIDE],
  [Prop.IMBUIA]: [IMBUIA],
  [Prop.GREAT_IMBUIA]: [GREAT_IMBUIA],
  [Prop.TREE_FERN]: [treeFern({ height: 26, reach: 18 }), treeFern({ height: 16, reach: 16 })],
});
