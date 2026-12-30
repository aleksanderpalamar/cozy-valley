import { Prop } from '../../domain/props.js';
import { drawRows, eachIn, grain } from '../../forest/art/sketch.js';
import { CENTER, GROUND } from './plantShapes.js';

const toneOf = (tones, light) => tones[Math.min(tones.length - 1, Math.max(0, Math.floor((1 - light) * 0.5 * tones.length)))];

export const drawBoulder = (sketch, { x, y, rx, ry }, tones, seed) =>
  eachIn({ x, y, rx, ry }, (column, row, across, down) => {
    if (row > GROUND) return;
    const facet = grain(Math.floor((column + row) / 4), Math.floor((row - column) / 5), seed) - 0.5;
    sketch.dot(column, row, toneOf(tones, -across * 0.5 - down * 0.8 + facet * 0.55));
  });

const STONES = Object.freeze(['t', 'u', 'v', 'w']);
const MAZE = Object.freeze({ ridge: Object.freeze(['f', 'g', 'h']), groove: Object.freeze(['h', 'i', 'i']) });

const brain = ({ rx, ry, seed }) => (sketch) =>
  eachIn({ x: CENTER, y: GROUND - ry + 2, rx, ry }, (x, y, across, down) => {
    if (y > GROUND) return;
    const wave = Math.sin(x * 0.95 + Math.sin(y * 0.75 + seed) * 2.1) + Math.sin(y * 1.05 + Math.sin(x * 0.55) * 1.6);
    const tones = wave > -0.25 ? MAZE.ridge : MAZE.groove;
    sketch.dot(x, y, toneOf(tones, -across * 0.55 - down * 0.8));
  });

const branch = (sketch, { x, y, angle, length, width, depth }) => {
  for (let step = 0; step < length; step += 1) {
    const [column, row] = [Math.round(x + Math.cos(angle) * step), Math.round(y - Math.sin(angle) * step)];
    const isTip = depth === 0 && step > length - 3;
    for (let across = 0; across < width; across += 1) {
      const ink = isTip ? 'I' : across === 0 ? 'f' : across === width - 1 && width > 1 ? 'h' : 'g';
      sketch.dot(column + across, row, ink);
    }
  }
  if (depth === 0) return;
  const end = { x: x + Math.cos(angle) * length, y: y - Math.sin(angle) * length };
  [-0.55, 0.05, 0.6].slice(0, depth + 1).forEach((turn, index) =>
    branch(sketch, { ...end, angle: angle + turn, length: length * (0.62 + index * 0.09), width: Math.max(2, width - 1), depth: depth - 1 }),
  );
};

const branches = (stems) => (sketch) =>
  stems.forEach(([x, angle, length]) => branch(sketch, { x: CENTER + x, y: GROUND, angle, length, width: 3, depth: 2 }));

const fan = ({ reach, tones }) => (sketch) => {
  const base = GROUND - 5;
  eachIn({ x: CENTER, y: base - reach * 0.75, rx: reach, ry: reach * 0.85 }, (x, y, across, down) => {
    const angle = Math.atan2(base - y, x - CENTER);
    const far = Math.hypot(x - CENTER, base - y);
    const isRib = Math.abs(Math.sin(angle * 9)) > 0.62;
    const isRing = Math.round(far + Math.sin(angle * 6)) % 4 === 0;
    const isEdge = across ** 2 + down ** 2 > 0.8;
    if (!isRib && !isRing && !isEdge) return;
    sketch.dot(x, y, toneOf(tones, -across * 0.6 - down * 0.7));
  });
  for (let step = 0; step < 8; step += 1) drawRows(sketch, CENTER - 1, GROUND - step, [`${tones[1]}${tones[2]}`]);
};

const tube = (sketch, { x, height, radius }, [light, body, shade, dark]) => {
  for (let step = 0; step < height; step += 1) {
    const swell = radius + Math.round(Math.sin((step / height) * Math.PI) * 1.2);
    for (let across = -swell; across <= swell; across += 1) {
      const share = across / swell;
      const isPore = grain(x + across, step, 5) < 0.12;
      const ink = share < -0.4 ? light : share < 0.35 ? body : shade;
      sketch.dot(x + across, GROUND - step, isPore ? shade : ink);
    }
  }
  eachIn({ x, y: GROUND - height, rx: radius, ry: 2 }, (column, row) => sketch.dot(column, row, dark));
  eachIn({ x, y: GROUND - height - 1, rx: radius, ry: 1.6 }, (column, row, across, down) => {
    if (across ** 2 + down ** 2 > 0.45) sketch.dot(column, row, light);
  });
};

const sponge = (tubes, tones) => (sketch) => tubes.forEach((shape) => tube(sketch, { ...shape, x: CENTER + shape.x }, tones));

const weedyRock = (stones, seed) => (sketch) => {
  stones.forEach(([x, y, rx, ry], index) => drawBoulder(sketch, { x: CENTER + x, y: GROUND - y, rx, ry }, STONES, seed + index));
  for (let index = 0; index < 5; index += 1) {
    const x = CENTER - 8 + Math.round(grain(index, seed, 3) * 16);
    const top = GROUND - 3 - Math.round(grain(index, seed, 4) * 3);
    drawRows(sketch, x, top, index % 2 ? ['b', 'c', 'd'] : ['.b', 'cc', '.d']);
  }
};

const PEBBLE_ROWS = Object.freeze([
  Object.freeze(['..tu......s..', '.tuuv....suu.', '..vv..E...v..', '......FG.....']),
  Object.freeze(['.E.....tu....', '.FG...tuuv...', '.......vv..s.', '...su.......u']),
]);
const SHELL_ROWS = Object.freeze([
  Object.freeze(['..jlj..', '.jIjIj.', 'jIjljIj', '.lmlml.', '..mmm..']),
  Object.freeze(['....EF.', '..EFGF.', 'EFFGFG.', '.GFGG..', '..GG...']),
]);
const pebbles = (rows) => (sketch) => drawRows(sketch, CENTER - 6, GROUND - 5, rows);

export const REEF_SHAPES = Object.freeze({
  [Prop.BRAIN_CORAL]: [brain({ rx: 10, ry: 9, seed: 1 }), brain({ rx: 8, ry: 7, seed: 4 })],
  [Prop.BRANCH_CORAL]: [branches([[-2, 1.9, 11], [1, 1.2, 10]]), branches([[-1, 1.6, 12], [2, 0.95, 8]])],
  [Prop.SEA_FAN]: [
    fan({ reach: 13, tones: ['o', 'p', 'q', 'r'] }),
    fan({ reach: 11, tones: ['j', 'l', 'm', 'n'] }),
    fan({ reach: 12, tones: ['f', 'g', 'h', 'i'] }),
  ],
  [Prop.SEA_SPONGE]: [
    sponge([{ x: -5, height: 13, radius: 3 }, { x: 4, height: 19, radius: 4 }], ['j', 'l', 'm', 'n']),
    sponge([{ x: 0, height: 15, radius: 6 }], ['f', 'g', 'h', 'i']),
  ],
  [Prop.SEA_ROCK]: [
    weedyRock([[2, 7, 10, 9], [-6, 3, 6, 6]], 1),
    weedyRock([[-1, 5, 9, 7], [7, 2, 5, 5]], 5),
    weedyRock([[0, 9, 8, 12]], 9),
  ],
  [Prop.SEA_PEBBLES]: PEBBLE_ROWS.map(pebbles),
  [Prop.SEA_SHELL]: SHELL_ROWS.map(pebbles),
});
