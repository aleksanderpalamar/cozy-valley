import { EVERYDAY_ATTIRE, TextureKey } from '../assets.js';
import { Prop } from '../domain/props.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { pickVariant } from '../domain/variation.js';
import { isWeed } from '../domain/wilds.js';
import { isFestive } from '../festival/art/festiveSheet.js';
import { isLighthouseProp } from '../lighthouse/art/lighthouseSheet.js';
import { isStonework } from '../mining/art/stoneSheet.js';
import { Depth } from './depth.js';
import { resolveLook } from './propLooks.js';

const FENCE_LINKS = Object.freeze([
  Object.freeze({ bit: 1, x: 0, y: -1 }),
  Object.freeze({ bit: 2, x: 1, y: 0 }),
  Object.freeze({ bit: 4, x: 0, y: 1 }),
  Object.freeze({ bit: 8, x: -1, y: 0 }),
]);

const FENCE_TYPES = Object.freeze([Prop.FENCE, Prop.GATE]);

const positionKey = (column, row) => `${column},${row}`;

const createFenceFrame = (props) => {
  const fences = new Set(
    props
      .filter(({ type }) => FENCE_TYPES.includes(type))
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

const createSprite = (scene, prop, textureKey, frame) => {
  const { type, column, row } = prop;
  const { columns, flat, jitter, lift } = resolveLook(type);
  const x = (column + columns / 2) * TILE_SIZE + resolveJitter(column, row, jitter);
  const y = (row + 1) * TILE_SIZE;
  return scene.add
    .image(x, y - lift, textureKey, frame)
    .setOrigin(0.5, 1)
    .setDepth(flat ? Depth.GROUND_DECORATION : y);
};

const sheetOf = (prop, attire) => {
  if (isFestive(prop)) return TextureKey.FESTIVE;
  if (isLighthouseProp(prop)) return TextureKey.LIGHTHOUSE;
  if (isStonework(prop)) return attire.stonework;
  return isWeed(prop) ? attire.weeds : attire.props;
};

const isSameProp = (first, second) =>
  first.type === second.type && first.buildingId === second.buildingId;

export const createPropSprites = (scene, map, attire = EVERYDAY_ATTIRE) => {
  const figures = new Map();

  const removeMissing = (visible) => {
    const wanted = new Map(visible.map((prop) => [positionKey(prop.column, prop.row), prop]));
    figures.forEach(({ prop, sprite }, key) => {
      if (wanted.has(key) && isSameProp(wanted.get(key), prop)) return;
      sprite.destroy();
      figures.delete(key);
    });
  };

  const sync = ({ props }) => {
    const visible = props.filter((prop) => !isHiddenForest(prop));
    const fenceFrame = createFenceFrame(props);
    removeMissing(visible);
    visible.forEach((prop) => {
      const { type, column, row } = prop;
      const key = positionKey(column, row);
      const isFence = type === Prop.FENCE;
      const known = figures.get(key);
      if (known && !isFence) return;
      const frame = isFence
        ? fenceFrame(prop)
        : `${type}-${pickVariant(column, row, resolveLook(type).variants)}`;
      if (known) known.sprite.setFrame(frame);
      else figures.set(key, { prop, sprite: createSprite(scene, prop, sheetOf(prop, attire), frame) });
    });
  };

  sync(map);
  return {
    sync,
    findOf(type, { column, row }) {
      const figure = figures.get(positionKey(column, row));
      return figure?.prop.type === type ? figure.sprite : null;
    },
    find: ({ column, row }) => figures.get(positionKey(column, row))?.sprite ?? null,
  };
};
