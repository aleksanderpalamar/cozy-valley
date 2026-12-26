import { findPoints } from './points.js';
import { PROPERTY_ID } from './property.js';
import { Prop } from './props.js';
import { doorstepTiles } from './structures.js';
import { TILE_SIZE } from './terrain.js';

const HOUSE_STEPS = Object.freeze([2, 3]);

export const listEntrances = (map, buildings) => [
  ...map.props
    .filter(({ type }) => type === Prop.HOUSE)
    .flatMap(({ column, row }) =>
      HOUSE_STEPS.map((step) => ({ column: column + step, row: row + 1 })),
    ),
  ...buildings.flatMap(doorstepTiles),
  ...findPoints(PROPERTY_ID).map(({ x, y }) => ({
    column: Math.floor(x / TILE_SIZE),
    row: Math.floor(y / TILE_SIZE),
  })),
  map.spawn,
];
