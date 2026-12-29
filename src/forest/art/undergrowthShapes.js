import { Prop } from '../../domain/props.js';
import { drawCrown, drawFronds } from './foliage.js';
import { drawRows, eachIn, grain } from './sketch.js';

const FLOOR = 97;
const MIDDLE = 48;

const thicket = (clumps, seed) => (sketch) => {
  drawCrown(sketch, clumps, seed);
  drawFronds(sketch, { x: MIDDLE - 3, y: FLOOR - 3, reach: 9, drop: 5, count: 5 });
};

const yerba = (sketch) => {
  drawRows(sketch, 47, 88, ['tu', 'tu', 'tu', 'tu', 'tu', 'tu', 'tu', 'tu', 'uu']);
  drawCrown(sketch, [[48, 84, 9, 6, 0.3], [44, 78, 7, 6], [52, 79, 7, 6, 0.2], [48, 72, 6, 6, -0.1]], 140);
  [[45, 80], [51, 83], [48, 75]].forEach(([x, y]) => sketch.dot(x, y, 'q'));
};

const fern = (reach, count) => (sketch) => drawFronds(sketch, { x: MIDDLE, y: FLOOR - 3, reach, drop: 5, count });

const litter = (seed) => (sketch) =>
  eachIn({ x: MIDDLE, y: 91, rx: 8, ry: 5 }, (column, row) => {
    const chance = grain(column, row, seed);
    if (chance < 0.17) drawRows(sketch, column, row, [chance < 0.08 ? 'xy' : 'yz']);
  });

const BROMELIAD = Object.freeze(['...p...p...', 'p...p.p...p', '.p..pqp..p.', '..p.qqq.p..', 'p..pqqqp..p', '.pp.pqp.pp.', '..PPpppPP..', '....PPP....']);
const PINE_CONE = Object.freeze(['..nnn..', '.ntntn.', 'ntntntu', 'nnntnnu', '.nnnuu.', '..uuu..', 't..n..t', '.n.....']);

export const UNDERGROWTH_SHAPES = Object.freeze({
  [Prop.UNDERGROWTH]: [
    thicket([[44, 90, 9, 7, 0.2], [53, 88, 8, 8, 0.3], [48, 84, 7, 6]], 160),
    thicket([[42, 91, 7, 6, 0.1], [52, 90, 10, 6, 0.3], [46, 86, 6, 5]], 170),
    (sketch) => drawFronds(sketch, { x: MIDDLE, y: FLOOR - 5, reach: 13, drop: 8, count: 9 }),
  ],
  [Prop.YERBA_MATE]: [yerba],
  [Prop.FERN]: [fern(9, 7), fern(7, 5)],
  [Prop.LEAF_LITTER]: [litter(21), litter(22), litter(23)],
  [Prop.BROMELIAD]: [(sketch) => drawRows(sketch, 43, 88, BROMELIAD)],
  [Prop.PINE_CONE]: [(sketch) => drawRows(sketch, 45, 88, PINE_CONE)],
});
