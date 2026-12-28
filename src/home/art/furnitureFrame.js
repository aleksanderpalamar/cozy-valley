import { ART_PALETTE } from '../../library/art/inks.js';
import { part } from '../../people/pixelGrid.js';

export const FURNITURE_FRAME = Object.freeze({ width: 56, height: 54 });

export const FURNITURE_INKS = Object.freeze({
  ...ART_PALETTE,
  c: '#cf6458',
  f: '#e8cea0',
  j: '#cf9d62',
  q: '#ebc98a',
  x: '#d98350',
  z: '#5f3b38',
});

const FLOOR_LINE = FURNITURE_FRAME.height - 1;

export const stand = (rows, { x = 0, up = 0 } = {}) => {
  const width = Math.max(...rows.map((row) => row.length));
  return part(Math.round((FURNITURE_FRAME.width - width) / 2) + x, FLOOR_LINE - rows.length - up, rows);
};

export const flip = (rows) => rows.map((row) => [...row].reverse().join(''));

export const bar = (ink, width, rows = 1) => Array(rows).fill(ink.repeat(width));
