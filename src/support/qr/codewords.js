import { createCorrection, createDivisor } from './errorCorrection.js';

const BLOCK_SIZES = Object.freeze([38, 38, 39, 39]);
const CORRECTION_SIZE = 22;
const DATA_SIZE = BLOCK_SIZES.reduce((total, size) => total + size, 0);
const HEADER_SIZE = 2;
const BYTE_MODE = 0b0100;
const PADDING = Object.freeze([0xec, 0x11]);

const createData = (text) => {
  const bytes = [...new TextEncoder().encode(text)];
  if (bytes.length > DATA_SIZE - HEADER_SIZE) {
    throw new RangeError(`O texto tem ${bytes.length} bytes; o QR Code aceita ${DATA_SIZE - HEADER_SIZE}.`);
  }
  const nibbles = [bytes.length, ...bytes].flatMap((byte) => [byte >>> 4, byte & 0xf]);
  const all = [BYTE_MODE, ...nibbles, 0];
  const data = Array.from(
    { length: all.length / 2 },
    (_, index) => (all[index * 2] << 4) | all[index * 2 + 1],
  );
  const missing = DATA_SIZE - data.length;
  return [...data, ...Array.from({ length: missing }, (_, index) => PADDING[index % 2])];
};

const splitBlocks = (data) => {
  let start = 0;
  return BLOCK_SIZES.map((size) => {
    start += size;
    return data.slice(start - size, start);
  });
};

const interleave = (blocks) => {
  const longest = Math.max(...blocks.map((block) => block.length));
  return Array.from({ length: longest }, (_, index) => blocks.map((block) => block[index]))
    .flat()
    .filter((byte) => byte !== undefined);
};

export const createCodewords = (text) => {
  const blocks = splitBlocks(createData(text));
  const divisor = createDivisor(CORRECTION_SIZE);
  return [
    ...interleave(blocks),
    ...interleave(blocks.map((block) => createCorrection(block, divisor))),
  ];
};
