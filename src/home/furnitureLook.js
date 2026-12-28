import { TextureKey } from '../assets.js';
import { Layer } from '../domain/home/furniture.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { Depth } from '../scenes/depth.js';
import { furnitureFrameOf, isPainted } from './art/furnitureSheet.js';

const WALL_LIFT = 6;
const ABOVE_TABLE = 0.5;
const ROW_STEP = 0.1;

const depthOf = ({ layer, row, baseRow }) => {
  switch (layer) {
    case Layer.COVER:
    case Layer.WALL:
      return Depth.GROUND_DECORATION;
    case Layer.SURFACE:
      return (baseRow + 1) * TILE_SIZE + ABOVE_TABLE - (baseRow - row) * ROW_STEP;
    default:
      return (row + 1) * TILE_SIZE;
  }
};

const liftOf = ({ layer, lift }) => (layer === Layer.WALL ? WALL_LIFT : lift);

export const describeFurniture = (prop, sheet = TextureKey.PROPS) => {
  const { type, facing, column, row, size } = prop;
  const art = isPainted({ kind: type, facing })
    ? { textureKey: TextureKey.FURNITURE, frame: furnitureFrameOf({ kind: type, facing }) }
    : { textureKey: sheet, frame: `${type}-0` };
  return {
    ...art,
    x: (column + size.width / 2) * TILE_SIZE,
    y: (row + 1) * TILE_SIZE - liftOf(prop),
    depth: depthOf(prop),
  };
};
