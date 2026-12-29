const FIELD_POLYNOMIAL = 0x11d;
const BITS = [7, 6, 5, 4, 3, 2, 1, 0];

const multiply = (first, second) =>
  BITS.reduce((product, bit) => {
    const doubled = (product << 1) ^ ((product >>> 7) * FIELD_POLYNOMIAL);
    return doubled ^ (((second >>> bit) & 1) * first);
  }, 0);

export const createDivisor = (degree) => {
  const divisor = Array.from({ length: degree }, (_, index) => Number(index === degree - 1));
  let root = 1;
  for (let step = 0; step < degree; step += 1) {
    for (let index = 0; index < degree; index += 1) {
      divisor[index] = multiply(divisor[index], root) ^ (divisor[index + 1] ?? 0);
    }
    root = multiply(root, 2);
  }
  return divisor;
};

export const createCorrection = (data, divisor) =>
  data.reduce(
    (remainder, byte) => {
      const factor = byte ^ remainder[0];
      const shifted = [...remainder.slice(1), 0];
      return shifted.map((value, index) => value ^ multiply(divisor[index], factor));
    },
    divisor.map(() => 0),
  );
