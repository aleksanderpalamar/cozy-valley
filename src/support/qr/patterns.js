const VERSION = 8;
export const QR_SIZE = VERSION * 4 + 17;

const LAST = QR_SIZE - 1;
const TIMING = 6;
const FINDERS = Object.freeze([
  [3, 3],
  [LAST - 3, 3],
  [3, LAST - 3],
]);
const ALIGNMENTS = Object.freeze([
  [24, 6],
  [6, 24],
  [24, 24],
  [42, 24],
  [24, 42],
  [42, 42],
]);
const FORMAT = Object.freeze({ generator: 0x537, degree: 10, mask: 0x5412 });
const RELEASE = Object.freeze({ generator: 0x1f25, degree: 12 });

const appendRemainder = (value, { generator, degree }) => {
  let remainder = value;
  for (let step = 0; step < degree; step += 1) {
    remainder = (remainder << 1) ^ ((remainder >>> (degree - 1)) * generator);
  }
  return (value << degree) | remainder;
};

const bitOf = (value, index) => ((value >>> index) & 1) === 1;

const eachAround = (radius, visit) => {
  for (let y = -radius; y <= radius; y += 1) {
    for (let x = -radius; x <= radius; x += 1) visit(x, y, Math.max(Math.abs(x), Math.abs(y)));
  }
};

const drawVersion = (put) => {
  const bits = appendRemainder(VERSION, RELEASE);
  for (let index = 0; index < 18; index += 1) {
    const far = QR_SIZE - 11 + (index % 3);
    const near = Math.floor(index / 3);
    put(far, near, bitOf(bits, index));
    put(near, far, bitOf(bits, index));
  }
};

const nearCorner = (index) => {
  if (index < 6) return [8, index];
  if (index < 8) return [8, index + 1];
  return index === 8 ? [7, 8] : [14 - index, 8];
};

const farCorner = (index) => (index < 8 ? [LAST - index, 8] : [8, QR_SIZE - 15 + index]);

export const drawFormat = (put, mask) => {
  const bits = appendRemainder(mask, FORMAT) ^ FORMAT.mask;
  for (let index = 0; index < 15; index += 1) {
    put(...nearCorner(index), bitOf(bits, index));
    put(...farCorner(index), bitOf(bits, index));
  }
  put(8, QR_SIZE - 8, true);
};

export const drawPatterns = (put) => {
  for (let index = 0; index < QR_SIZE; index += 1) {
    put(index, TIMING, index % 2 === 0);
    put(TIMING, index, index % 2 === 0);
  }
  FINDERS.forEach(([column, row]) =>
    eachAround(4, (x, y, ring) => put(column + x, row + y, ring !== 2 && ring !== 4)),
  );
  ALIGNMENTS.forEach(([column, row]) =>
    eachAround(2, (x, y, ring) => put(column + x, row + y, ring !== 1)),
  );
  drawVersion(put);
};
