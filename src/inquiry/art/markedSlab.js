import { sprite } from '../../library/art/brushes.js';

const CLEAR = '.';

export const overlay = (base, top, x, y) =>
  base.map((row, rowIndex) =>
    [...row]
      .map((ink, column) => {
        const drawn = top[rowIndex - y]?.[column - x] ?? CLEAR;
        return drawn === CLEAR ? ink : drawn;
      })
      .join(''),
  );

const SLAB = sprite(
  '...hhhhhhhh...', '..hhhhhhhhha..', '.hhhhhhhhhhaa.', '.hhhhhhhhhhaa.', '.hhhhhhhhhhaa.', '.hhhhhhhhhhaa.', '.hhhhhhhhhhaa.', '.hhhhhhhhhhaa.',
  '.hhhhhhhhhhaa.', '.hhhhhhhhhhaa.', '.hhhhhhhhhhaa.', '.hhhhhhhhhhaa.', '.hhhhhhhhhhaa.', '.hhhhhhhhhhaa.', '.hhhhhhhhhhaa.', '.hhhhhhhhhhaa.',
  'ghhhhhhhhhaaag', 'gghhaahhhaaagg', '.ggg.ggg.ggg..',
);
export const MARKS = Object.freeze({
  hood: ['..n..', '.n.n.', 'n...n'],
  beads: ['.n.', '...', '.n.', '...', '.n.'],
  rings: ['.nnn.', 'n.n.n', '.nnn.'],
  arch: ['.nnn.', 'n...n', 'nnnnn'],
  fork: ['n...n', '.n.n.', '..n..', '..n..'],
});

export const markSlab = (...marks) =>
  marks.reduce((slab, [mark, x, y]) => overlay(slab, MARKS[mark], x, y), SLAB);
