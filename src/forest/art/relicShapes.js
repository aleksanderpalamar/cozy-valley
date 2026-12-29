import { Prop } from '../../domain/props.js';
import { drawRows, eachIn, grain } from './sketch.js';

const FLOOR = 97;
const MIDDLE = 48;

const drawSlab = (sketch, { x = MIDDLE, width, height, tilt = 0, seed = 0 }) => {
  for (let row = 0; row < height; row += 1) {
    const taper = row < 3 ? 3 - row : 0;
    const shift = Math.round(((height - row) / height) * tilt);
    const left = x - Math.floor(width / 2) + taper + shift;
    const right = left + width - taper * 2;
    for (let column = left; column < right; column += 1) {
      const share = (column - left) / (right - left);
      const isMossy = grain(Math.floor(column / 2), Math.floor(row / 2), seed) < (row > height - 7 ? 0.5 : 0.12);
      const lit = share < 0.2 ? 'w' : share < 0.65 ? 'l' : share < 0.88 ? 's' : 'r';
      sketch.dot(column, FLOOR - height + 1 + row, isMossy ? (share < 0.5 ? 'm' : 'M') : lit);
    }
  }
};

const CARVING = Object.freeze({
  PATH: Object.freeze(['rr', 'rr', '..', 'rr', 'rr', '..', 'rr', 'rr']),
  RINGS: Object.freeze(['.rrr.', 'r...r', 'r.r.r', 'r...r', '.rrr.']),
  WORN: Object.freeze(['.rr..', '.....', 'r..r.', '.....', '.r...']),
});

const slab = (shape, carving, [x, y]) => (sketch) => {
  drawSlab(sketch, shape);
  drawRows(sketch, x, y, carving);
};

const boulder = ({ x, y, rx, ry, seed }) => (sketch) =>
  eachIn({ x, y, rx, ry }, (column, row, across, down) => {
    const light = -across * 0.6 - down * 0.8;
    const isMossy = down < -0.1 && grain(Math.floor(column / 2), row, seed) < 0.6;
    const stone = light > 0.45 ? 'w' : light > 0 ? 'l' : light > -0.5 ? 's' : 'r';
    sketch.dot(column, row, isMossy ? (light > 0.3 ? 'm' : 'M') : stone);
  });

const hearth = (sketch) => {
  eachIn({ x: MIDDLE, y: 88, rx: 11, ry: 6 }, (column, row) => sketch.dot(column, row, grain(column, row, 9) < 0.3 ? 'z' : 'g'));
  [[36, 88], [39, 83], [46, 81], [54, 82], [60, 86], [58, 92], [50, 94], [41, 93]].forEach(([x, y], index) =>
    boulder({ x, y, rx: 4.5, ry: 3.6, seed: index })(sketch),
  );
};

const log = ({ left, right, top, hasSeat }) => (sketch) => {
  for (let column = left; column <= right; column += 1) {
    for (let row = top; row < top + 11; row += 1) {
      const down = (row - top) / 11;
      const isMossy = down < 0.35 && !hasSeat && grain(Math.floor(column / 3), row, 4) < 0.65;
      const bark = down < 0.3 ? 't' : down < 0.7 ? 'n' : 'u';
      const groove = grain(Math.floor(column / 5), row, 8) < 0.2 ? 'u' : bark;
      sketch.dot(column, row, isMossy ? 'm' : groove);
    }
  }
  eachIn({ x: right, y: top + 5, rx: 3, ry: 5.4 }, (column, row, across, down) =>
    sketch.dot(column, row, across ** 2 + down ** 2 < 0.25 ? 'n' : 't'),
  );
  if (hasSeat) for (let column = left + 3; column < right - 3; column += 1) drawRows(sketch, column, top - 1, ['y', 't']);
};

const roots = (sketch) => {
  [[34, 62, 86], [36, 60, 90], [32, 64, 94]].forEach(([left, right, y], index) => {
    for (let column = left; column <= right; column += 1) {
      const row = y + Math.round(Math.sin(column / 3.4 + index * 2) * 2);
      drawRows(sketch, column, row - 1, ['t', 'n', 'u']);
    }
  });
  [[39, 88], [51, 87], [45, 92], [57, 92]].forEach(([x, y]) => drawRows(sketch, x - 2, y - 1, ['wlll', 'llls', 'sssr']));
};

const mortar = (sketch) => {
  boulder({ x: MIDDLE, y: 90, rx: 9, ry: 7, seed: 31 })(sketch);
  eachIn({ x: MIDDLE - 1, y: 86, rx: 5, ry: 2.4 }, (column, row, across, down) => sketch.dot(column, row, down < 0 ? 'r' : 'v'));
};

const cairn = (sketch) =>
  [[48, 93, 8, 4], [47, 88, 6, 3.4], [49, 84, 4.6, 2.8], [48, 80, 3, 2.2]].forEach(([x, y, rx, ry], index) =>
    boulder({ x, y, rx, ry, seed: index === 3 ? 200 : 40 + index })(sketch),
  );

const stepping = (seed) => (sketch) => {
  eachIn({ x: MIDDLE, y: 90, rx: 7.4, ry: 6 }, (column, row, across, down) =>
    sketch.dot(column, row, down > 0.6 ? 'r' : grain(column, row, seed) < 0.1 ? 'm' : across + down < -0.4 ? 'w' : 'l'),
  );
};

export const RELIC_SHAPES = Object.freeze({
  [Prop.REST_STONE]: [slab({ width: 12, height: 26, seed: 1 }, CARVING.PATH, [47, 78])],
  [Prop.RING_STONE]: [
    slab({ width: 13, height: 32, seed: 2 }, CARVING.RINGS, [45, 72]),
    slab({ width: 11, height: 27, tilt: 2, seed: 3 }, CARVING.WORN, [47, 78]),
    slab({ width: 14, height: 29, tilt: -2, seed: 4 }, CARVING.PATH, [46, 74]),
  ],
  [Prop.LEANING_STONE]: [slab({ width: 13, height: 22, tilt: 7, seed: 5 }, CARVING.WORN, [48, 82])],
  [Prop.OLD_HEARTH]: [hearth],
  [Prop.GNARLED_ROOTS]: [roots],
  [Prop.GRINDING_STONE]: [mortar],
  [Prop.CAIRN]: [cairn],
  [Prop.LOG_SEAT]: [log({ left: 34, right: 61, top: 86, hasSeat: true })],
  [Prop.STEPPING_STONE]: [stepping(51), stepping(52)],
});
