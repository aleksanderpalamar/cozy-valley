import { TextureKey } from '../assets.js';
import { Prop } from '../domain/props.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { pickVariant } from '../domain/variation.js';
import { Depth } from './depth.js';
import { resolveLook } from './propLooks.js';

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
  const sprites = new Map();

  map.props.forEach((prop) => {
    const { type, column, row } = prop;
    if (isHiddenForest(prop)) return;
    const { variants, columns, flat, jitter, lift } = resolveLook(type);
    const x = (column + columns / 2) * TILE_SIZE + resolveJitter(column, row, jitter);
    const y = (row + 1) * TILE_SIZE;
    const frame =
      type === Prop.FENCE ? fenceFrame(prop) : `${type}-${pickVariant(column, row, variants)}`;

    const sprite = scene.add
      .image(x, y - lift, TextureKey.PROPS, frame)
      .setOrigin(0.5, 1)
      .setDepth(flat ? Depth.GROUND_DECORATION : y);
    sprites.set(positionKey(column, row), sprite);
  });

  return { find: ({ column, row }) => sprites.get(positionKey(column, row)) ?? null };
};
