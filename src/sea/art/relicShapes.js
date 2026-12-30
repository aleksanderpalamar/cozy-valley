import { Prop } from '../../domain/props.js';
import { drawRows, eachIn, grain } from '../../forest/art/sketch.js';
import { CENTER, GROUND } from './plantShapes.js';
import { drawBoulder } from './reefShapes.js';

const WOOD = Object.freeze(['A', 'B', 'C', 'D']);
const IRON = Object.freeze(['g', 'h', 'i', 'D']);
const STONES = Object.freeze(['t', 'u', 'v', 'w']);

const bar = (sketch, x, y, width, height, [light, body, shade, dark]) => {
  for (let down = 0; down < height; down += 1) {
    for (let across = 0; across < width; across += 1) {
      const isWorn = grain(x + across, y + down, 8) < 0.14;
      const isEdge = across === width - 1 || down === height - 1;
      const ink = across === 0 || down === 0 ? light : isEdge ? shade : body;
      sketch.dot(x + across, y + down, isWorn ? dark : ink);
    }
  }
};

const moss = (sketch, spots) => spots.forEach(([x, y, size]) => drawRows(sketch, CENTER + x, GROUND - y, ['bacb', 'cbdc', '.d.d'].map((row) => row.slice(0, size))));

const post = (sketch) => {
  bar(sketch, CENTER - 3, GROUND - 74, 7, 75, WOOD);
  for (let row = GROUND - 26; row <= GROUND; row += 1) {
    if (grain(row, 3, 1) < 0.6) sketch.dot(CENTER - 3 + Math.floor(grain(row, 1, 2) * 7), row, grain(row, 2, 5) < 0.5 ? 'c' : 'b');
    if (grain(row, 7, 1) < 0.35) drawRows(sketch, CENTER - 2 + Math.floor(grain(row, 5, 2) * 5), row, ['sE']);
  }
};

const anchor = (sketch) => {
  const x = CENTER;
  bar(sketch, x - 1, GROUND - 25, 4, 24, IRON);
  bar(sketch, x - 8, GROUND - 21, 18, 3, IRON);
  for (let step = 0; step <= 26; step += 1) {
    const angle = Math.PI * (step / 26);
    const [column, row] = [Math.round(x + 1 - Math.cos(angle) * 13), Math.round(GROUND - 11 + Math.sin(angle) * 10)];
    drawRows(sketch, column, row, ['gh', 'hi', 'iD']);
  }
  drawRows(sketch, x - 14, GROUND - 16, ['.g..', 'ghh.', 'ghhi', '.hi.']);
  drawRows(sketch, x + 13, GROUND - 16, ['..h.', '.ghi', 'ghhi', '.hi.']);
  drawRows(sketch, x - 3, GROUND - 32, ['..ghh...', '.g...i..', '.h...i..', '..hii...']);
  moss(sketch, [[-7, 21, 4], [3, 8, 4], [9, 7, 3]]);
};

const hullLine = (across) => Math.round(8 * across ** 2);

const boat = (sketch) => {
  const [left, right] = [CENTER - 46, CENTER + 46];
  for (let x = left; x <= right; x += 1) {
    const across = (x - CENTER) / 46;
    const top = GROUND - 27 - hullLine(across);
    const bottom = GROUND - Math.round(11 * across ** 4);
    for (let y = top; y <= bottom; y += 1) {
      const plank = Math.floor((y - top) / 5);
      const isSeam = (y - top) % 5 === 4;
      const isJoint = (x + plank * 17) % 31 === 0;
      const isHole = Math.hypot((x - CENTER - 21) / 1.35, y - GROUND + 12) < 6.4;
      const ink = isSeam || isJoint ? 'D' : y === top + 1 ? 'A' : grain(Math.floor(x / 3), plank, 2) < 0.3 ? 'C' : 'B';
      sketch.dot(x, y, isHole ? 'K' : ink);
    }
    drawRows(sketch, x, top - 2, ['F', 'A', 'B']);
  }
  [-26, 0, 26].forEach((x) => bar(sketch, CENTER + x - 2, GROUND - 35 - hullLine(x / 46), 4, 9, WOOD));
  [[-34, 22], [-18, 25], [6, 9], [31, 27], [-6, 26], [38, 10], [-40, 12]].forEach(([x, y]) => moss(sketch, [[x, y, 4], [x + 3, y - 1, 3]]));
  drawRows(sketch, CENTER - 32, GROUND - 15, ['.F..F..F.', 'F.FF.FF.F', '.F..F..F.']);
};

const ballast = (sketch) => {
  const layers = [[-9, 3], [0, 3], [9, 3], [-5, 8], [5, 8], [0, 13]];
  layers.forEach(([x, y], index) => drawBoulder(sketch, { x: CENTER + x, y: GROUND - y, rx: 5, ry: 3.4 }, STONES, index));
  moss(sketch, [[-12, 3, 3], [6, 9, 3]]);
};

const jar = (x, scale = 1) => (sketch) => {
  const [rx, ry] = [6 * scale, 7 * scale];
  eachIn({ x: CENTER + x, y: GROUND - ry + 1, rx, ry }, (column, row, across, down) => {
    if (row > GROUND) return;
    const light = -across * 0.7 - down * 0.5;
    const isBand = Math.round(down * 6) === -2;
    sketch.dot(column, row, isBand ? 'E' : light > 0.3 ? 'g' : light > -0.3 ? 'h' : 'i');
  });
  bar(sketch, CENTER + x - 3, Math.round(GROUND - ry * 2 - 1), 7, 4, ['g', 'h', 'i', 'i']);
  drawRows(sketch, CENTER + x - 2, Math.round(GROUND - ry * 2 - 2), ['KKKKK']);
};

const lamps = (sketch) =>
  [-14, -5, 4, 13].forEach((x) => {
    drawRows(sketch, CENTER + x - 4, GROUND - 6, ['...gg...', '.gghhhi.', 'ghhhhhii', '.hhiiii.', '..iiii..']);
    drawRows(sketch, CENTER + x, GROUND - 7, ['KK']);
  });

const MARK_ROWS = Object.freeze(['..I..', '.I.I.', 'I...I', '..I..', '.I.I.', 'I...I']);

const mark = (signRows) => (sketch) => {
  drawBoulder(sketch, { x: CENTER, y: GROUND - 14, rx: 9, ry: 18 }, STONES, 21);
  drawRows(sketch, CENTER - 2, GROUND - 24, signRows.map((row) => row.replaceAll('I', 's')));
  drawRows(sketch, CENTER - 2, GROUND - 23, signRows.map((row) => row.replaceAll('I', 'w')).map((row, index) => (index % 2 ? '.....' : row)));
  drawRows(sketch, CENTER - 2, GROUND - 24, signRows.map((row) => row.replaceAll('I', 's')));
  moss(sketch, [[-9, 5, 4], [4, 6, 4], [-5, 30, 3]]);
};

const slab = (sketch) => {
  bar(sketch, CENTER - 15, GROUND - 14, 31, 13, STONES);
  bar(sketch, CENTER - 15, GROUND - 3, 31, 4, ['v', 'w', 'w', 'K']);
  drawRows(sketch, CENTER - 10, GROUND - 11, ['.s...s.s...ss..s...s', 's.s.s...s.s..s.s.s.s', '.....s...s...s......', 's.s..s.ss..s..ss.s.s']);
  moss(sketch, [[-15, 13, 4], [11, 5, 4], [6, 15, 3]]);
};

const coil = (sketch) =>
  [[0, 3, 10], [1, 6, 8], [0, 9, 6]].forEach(([x, y, rx]) =>
    eachIn({ x: CENTER + x, y: GROUND - y, rx, ry: 3 }, (column, row, across, down) =>
      sketch.dot(column, row, (column + row) % 3 === 0 ? 'G' : across - down < 0.1 ? 'E' : 'F'),
    ),
  );

const trap = (sketch) => {
  eachIn({ x: CENTER, y: GROUND - 8, rx: 13, ry: 9 }, (x, y, across, down) => {
    if (y > GROUND) return;
    const isRib = x % 4 === 0 || (y + 1) % 5 === 0;
    const isRim = across ** 2 + down ** 2 > 0.82;
    if (isRib || isRim) sketch.dot(x, y, across < 0 ? 'F' : 'G');
  });
  eachIn({ x: CENTER - 9, y: GROUND - 8, rx: 3, ry: 5 }, (x, y) => sketch.dot(x, y, 'D'));
};

const stack = (heights, seed) => (sketch) => {
  heights.forEach(([x, height, rx], index) => drawBoulder(sketch, { x: CENTER + x, y: GROUND - 1, rx, ry: height }, STONES, seed + index));
  for (let x = CENTER - 20; x <= CENTER + 20; x += 1) {
    const isWet = sketch.read(x, GROUND - 2) !== null;
    if (isWet) drawRows(sketch, x, GROUND - 4, [grain(x, seed, 1) < 0.5 ? 'c' : 'w', 'w', x % 3 ? 'x' : 's', x % 4 ? 'x' : 'z']);
  }
};

const buoy = (sketch) => {
  drawRows(sketch, CENTER - 4, GROUND - 14, ['...ii...', '...ii...', '..jllm..', '.jllllm.', 'jllllllm', 'IIIIIIIE', 'jllllllm', '.lllllm.', '..xxxx..', 'x.zz.x.x']);
};

const FORK = Object.freeze(['s...s', '.s.s.', '..s..', '..s..', '..s..', '..s..'].map((row) => row.replaceAll('s', 'I')));

export const RELIC_SHAPES = Object.freeze({
  [Prop.PIER_POST]: [post],
  [Prop.OLD_ANCHOR]: [anchor],
  [Prop.SUNKEN_BOAT]: [boat],
  [Prop.BALLAST_STONES]: [ballast],
  [Prop.CLAY_LAMPS]: [lamps],
  [Prop.CLAY_JAR]: [jar(0), jar(0, 0.8)],
  [Prop.SEA_MARK]: [mark(MARK_ROWS), mark(FORK)],
  [Prop.SUNKEN_SLAB]: [slab],
  [Prop.ROPE_COIL]: [coil],
  [Prop.FISH_TRAP]: [trap],
  [Prop.SEA_STACK]: [stack([[-6, 20, 11], [7, 14, 10]], 2), stack([[0, 26, 12], [-11, 9, 7]], 6), stack([[2, 15, 14]], 11)],
  [Prop.BUOY]: [buoy],
});
