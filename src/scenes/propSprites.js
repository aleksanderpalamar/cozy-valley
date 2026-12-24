import { TextureKey } from '../assets.js';
import { Prop } from '../domain/props.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { pickVariant } from '../domain/variation.js';
import { Depth } from './depth.js';

const DEFAULT_LOOK = Object.freeze({ variants: 1, columns: 1, flat: false, jitter: 0 });

const look = (overrides) => Object.freeze({ ...DEFAULT_LOOK, ...overrides });

const LOOKS = Object.freeze({
  [Prop.TREE]: look({ variants: 4, jitter: 2 }),
  [Prop.FOREST]: look({ variants: 4, jitter: 5 }),
  [Prop.ROCK]: look({ variants: 2 }),
  [Prop.BUSH]: look({ variants: 2, jitter: 1 }),
  [Prop.HOUSE]: look({ columns: 6 }),
  [Prop.SHOP]: look({ columns: 6 }),
  [Prop.ROSE_COTTAGE]: look({ columns: 6 }),
  [Prop.TEAL_COTTAGE]: look({ columns: 6 }),
  [Prop.SLATE_COTTAGE]: look({ columns: 6 }),
  [Prop.LILAC_COTTAGE]: look({ columns: 6 }),
  [Prop.WELL]: look({ columns: 2 }),
  [Prop.BRIDGE]: look({ columns: 6, flat: true }),
  [Prop.MUSHROOM]: look({ variants: 2, jitter: 2 }),
  [Prop.STALL]: look({ columns: 3 }),
  [Prop.FOUNTAIN]: look({ columns: 3 }),
  [Prop.FLOWERS]: look({ variants: 4, flat: true }),
  [Prop.TALL_GRASS]: look({ variants: 3, jitter: 2 }),
  [Prop.LILY]: look({ variants: 2, flat: true }),
});

const FENCE_LINKS = Object.freeze([
  Object.freeze({ bit: 1, x: 0, y: -1 }),
  Object.freeze({ bit: 2, x: 1, y: 0 }),
  Object.freeze({ bit: 4, x: 0, y: 1 }),
  Object.freeze({ bit: 8, x: -1, y: 0 }),
]);

const positionKey = (column, row) => `${column},${row}`;

const createFenceFrame = (props) => {
  const fences = new Set(
    props
      .filter(({ type }) => type === Prop.FENCE)
      .map(({ column, row }) => positionKey(column, row)),
  );
  return ({ column, row }) => {
    const links = FENCE_LINKS.filter(({ x, y }) => fences.has(positionKey(column + x, row + y)));
    return `${Prop.FENCE}-${links.reduce((mask, { bit }) => mask | bit, 0)}`;
  };
};

const resolveJitter = (column, row, amount) => pickVariant(row, column, amount * 2 + 1) - amount;

const isHiddenForest = ({ type, column, row }) =>
  type === Prop.FOREST && (column + row) % 2 !== 0;

export const createPropSprites = (scene, map) => {
  const fenceFrame = createFenceFrame(map.props);

  map.props.forEach((prop) => {
    const { type, column, row } = prop;
    if (isHiddenForest(prop)) return;
    const { variants, columns, flat, jitter } = LOOKS[type] ?? DEFAULT_LOOK;
    const x = (column + columns / 2) * TILE_SIZE + resolveJitter(column, row, jitter);
    const y = (row + 1) * TILE_SIZE;
    const frame =
      type === Prop.FENCE ? fenceFrame(prop) : `${type}-${pickVariant(column, row, variants)}`;

    scene.add
      .image(x, y, TextureKey.PROPS, frame)
      .setOrigin(0.5, 1)
      .setDepth(flat ? Depth.GROUND_DECORATION : y);
  });
};
