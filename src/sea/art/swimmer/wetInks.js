import { Foam, WET } from './swimLayers.js';

const WATER = '#4593bf';
const TINT = 0.6;
const CLEARNESS = 'd0';
const FOAM_INKS = Object.freeze({ [Foam.BRIGHT]: '#f4fcff', [Foam.SOFT]: '#bfe6f2' });

const channel = (color, start) => Number.parseInt(color.slice(start, start + 2), 16);
const toHex = (value) => Math.round(value).toString(16).padStart(2, '0');

const soak = (color) =>
  `#${[1, 3, 5].map((start) => toHex(channel(color, start) * (1 - TINT) + channel(WATER, start) * TINT)).join('')}${CLEARNESS}`;

export const wetPalette = (palette) => ({
  ...palette,
  ...Object.fromEntries(Object.entries(palette).map(([ink, color]) => [`${WET}${ink}`, soak(color)])),
  ...FOAM_INKS,
});
