const RANGE = 2 ** 32;
const DAY_FACTOR = 0x9e3779b1;
const SALT_FACTOR = 0x85ebca6b;

const scramble = (value) => {
  const first = Math.imul(value ^ (value >>> 16), 0x7feb352d);
  const second = Math.imul(first ^ (first >>> 15), 0x846ca68b);
  return (second ^ (second >>> 16)) >>> 0;
};

export const MAX_SEED = RANGE - 1;

export const drawAt = (seed, day, salt) =>
  scramble(scramble(seed ^ Math.imul(day, DAY_FACTOR)) ^ Math.imul(salt + 1, SALT_FACTOR)) / RANGE;

export const createSeed = (random = Math.random) => Math.floor(random() * RANGE);
