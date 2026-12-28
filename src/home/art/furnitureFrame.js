import { ART_PALETTE } from '../../library/art/inks.js';
import { part } from '../../people/pixelGrid.js';

export const FURNITURE_FRAME = Object.freeze({ width: 56, height: 68 });

export const FURNITURE_INKS = Object.freeze({
  ...ART_PALETTE,
  c: '#cf6458',
  f: '#e8cea0',
  j: '#cf9d62',
  q: '#ebc98a',
  x: '#d98350',
  z: '#5f3b38',
  A: '#40405a',
  B: '#5d6078',
  C: '#828a9b',
  D: '#abb4b9',
  E: '#d5dbd2',
  F: '#3f8049',
  G: '#5f9f4c',
  H: '#bddc74',
  R: '#a94655',
  Y: '#fbe08d',
});

const FLOOR_LINE = FURNITURE_FRAME.height - 1;

export const stand = (rows, { x = 0, up = 0 } = {}) => {
  const width = Math.max(...rows.map((row) => row.length));
  return part(Math.round((FURNITURE_FRAME.width - width) / 2) + x, FLOOR_LINE - rows.length - up, rows);
};

export const flip = (rows) => rows.map((row) => [...row].reverse().join(''));

export const bar = (ink, width, rows = 1) => Array(rows).fill(ink.repeat(width));
