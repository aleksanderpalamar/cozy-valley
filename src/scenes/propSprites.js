import { EVERYDAY_ATTIRE, TextureKey } from '../assets.js';
import { Prop } from '../domain/props.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { pickVariant } from '../domain/variation.js';
import { isWeed } from '../domain/wilds.js';
import { isFestive } from '../festival/art/festiveSheet.js';
import { isForestProp } from '../forest/art/forestSheet.js';
import { isAnnex } from '../home/art/annexSheet.js';
import { describeFurniture } from '../home/furnitureLook.js';
import { isLighthouseProp } from '../lighthouse/art/lighthouseSheet.js';
import { isStonework } from '../mining/art/stoneSheet.js';
import { isSeaProp } from '../sea/art/seaSheet.js';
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

const keyOf = ({ furnitureId, column, row }) => furnitureId ?? positionKey(column, row);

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
  const { columns, flat, jitter, lift, behind } = resolveLook(type);
  const x = (column + columns / 2) * TILE_SIZE + resolveJitter(column, row, jitter);
  const y = (row + 1) * TILE_SIZE;
  return scene.add
    .image(x, y - lift, textureKey, frame)
    .setOrigin(0.5, 1)
    .setDepth(flat ? Depth.GROUND_DECORATION : y - behind);
};

const createFurniture = (scene, prop, attire) => {
  const { x, y, depth, textureKey, frame } = describeFurniture(prop, attire.props);
  return scene.add.image(x, y, textureKey, frame).setOrigin(0.5, 1).setDepth(depth);
};

const sheetOf = (prop, attire) => {
  if (isFestive(prop)) return TextureKey.FESTIVE;
  if (isLighthouseProp(prop)) return TextureKey.LIGHTHOUSE;
  if (isAnnex(prop)) return attire.annexes;
  if (isStonework(prop)) return attire.stonework;
  if (isForestProp(prop)) return attire.forest;
  if (isSeaProp(prop)) return TextureKey.SEA_PROPS;
  return isWeed(prop) ? attire.weeds : attire.props;
};

const MARKS = Object.freeze(['type', 'buildingId', 'facing', 'column', 'row', 'lift', 'baseRow']);

const isSameProp = (first, second) => MARKS.every((mark) => first[mark] === second[mark]);

export const createPropSprites = (scene, map, attire = EVERYDAY_ATTIRE) => {
  const figures = new Map();

  const removeMissing = (visible) => {
    const wanted = new Map(visible.map((prop) => [keyOf(prop), prop]));
    figures.forEach(({ prop, sprite }, key) => {
      if (wanted.has(key) && isSameProp(wanted.get(key), prop)) return;
      sprite.destroy();
      figures.delete(key);
    });
  };

  const dress = (prop, fenceFrame) => {
    if (prop.furnitureId !== undefined) return createFurniture(scene, prop, attire);
    const { type, column, row } = prop;
    const frame =
      type === Prop.FENCE
        ? fenceFrame(prop)
        : `${type}-${pickVariant(column, row, resolveLook(type).variants)}`;
    return createSprite(scene, prop, sheetOf(prop, attire), frame);
  };

  const sync = ({ props }) => {
    const visible = props.filter((prop) => !isHiddenForest(prop));
    const fenceFrame = createFenceFrame(props);
    removeMissing(visible);
    visible.forEach((prop) => {
      const known = figures.get(keyOf(prop));
      if (!known) figures.set(keyOf(prop), { prop, sprite: dress(prop, fenceFrame) });
      else if (prop.type === Prop.FENCE) known.sprite.setFrame(fenceFrame(prop));
    });
  };

  sync(map);
  return {
    sync,
    findOf(type, place) {
      const figure = figures.get(keyOf(place));
      return figure?.prop.type === type ? figure.sprite : null;
    },
    find: (place) => figures.get(keyOf(place))?.sprite ?? null,
  };
};
