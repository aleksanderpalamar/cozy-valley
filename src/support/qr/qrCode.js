import { createCodewords } from './codewords.js';
import { QR_SIZE, drawFormat, drawPatterns } from './patterns.js';
import { penaltyOf } from './penalty.js';

const TIMING_COLUMN = 6;

const MASKS = Object.freeze([
  (x, y) => (x + y) % 2 === 0,
  (x, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
]);

const listPath = () => {
  const path = [];
  let isUpward = true;
  for (let right = QR_SIZE - 1; right > 0; right -= 2) {
    if (right === TIMING_COLUMN) right -= 1;
    for (let step = 0; step < QR_SIZE; step += 1) {
      const y = isUpward ? QR_SIZE - 1 - step : step;
      path.push([right, y], [right - 1, y]);
    }
    isUpward = !isUpward;
  }
  return path;
};

const createBitReader = (codewords) => (index) =>
  (((codewords[index >>> 3] ?? 0) >>> (7 - (index & 7))) & 1) === 1;

export const paintQrCode = (text, mask) => {
  const rows = Array.from({ length: QR_SIZE }, () => Array(QR_SIZE).fill(null));
  const put = (x, y, isDark) => {
    if (rows[y]?.[x] !== undefined) rows[y][x] = isDark;
  };
  drawPatterns(put);
  drawFormat(put, mask);
  const readBit = createBitReader(createCodewords(text));
  listPath()
    .filter(([x, y]) => rows[y][x] === null)
    .forEach(([x, y], index) => put(x, y, readBit(index) !== MASKS[mask](x, y)));
  return rows;
};

export const createQrCode = (text) => {
  const options = MASKS.map((_, mask) => paintQrCode(text, mask));
  const penalties = options.map(penaltyOf);
  return options[penalties.indexOf(Math.min(...penalties))];
};
