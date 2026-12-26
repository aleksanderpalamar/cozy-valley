import { compose, part } from '../../people/pixelGrid.js';
import { paintGrid } from '../../people/paintPeople.js';
import { ART_PALETTE } from '../../library/art/inks.js';
import { spriteOf } from './signSprites.js';

const keyOf = ({ signId, isTrace, answerId }) =>
  ['sign', signId, ...(isTrace ? [answerId] : [])].join(':');

export const drawSign = (look) => {
  const rows = spriteOf(look);
  const size = { width: Math.max(...rows.map((row) => row.length)), height: rows.length };
  return compose(size, [part(0, 0, rows)]);
};

export const ensureSignTexture = (textures, look) => {
  const key = keyOf(look);
  if (textures.exists(key)) return key;
  const grid = drawSign(look);
  const texture = textures.createCanvas(key, grid.width, grid.height);
  if (texture === null) return null;
  paintGrid(texture.context, grid, ART_PALETTE);
  texture.refresh();
  return key;
};
