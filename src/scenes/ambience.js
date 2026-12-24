import { EffectFrame, TextureKey } from '../assets.js';
import { Prop } from '../domain/props.js';
import { TILE_SIZE, Terrain } from '../domain/terrain.js';
import { pickVariant } from '../domain/variation.js';
import { Depth } from './depth.js';

const SPARKLE_ANIMATION = 'water-sparkle';
const SPARKLE_SPACING = 5;
const SPARKLE_FRAME_RATE = 3;
const SPARKLE_PAUSE_MS = 1800;
const HOUSES = Object.freeze([
  Prop.HOUSE,
  Prop.SHOP,
  Prop.ROSE_COTTAGE,
  Prop.TEAL_COTTAGE,
  Prop.SLATE_COTTAGE,
  Prop.LILAC_COTTAGE,
]);
const EMBERS = Object.freeze({ x: 24, y: -10 });
const CHIMNEY = Object.freeze({ x: 81, y: -112 });

const isOpenWater = (map, column, row) =>
  [0, 1, -1].every((offset) => map.terrain[row + offset]?.[column] === Terrain.WATER);

const createWaterSparkles = (scene, map) => {
  if (!scene.anims.exists(SPARKLE_ANIMATION)) {
    scene.anims.create({
      key: SPARKLE_ANIMATION,
      frames: EffectFrame.SPARKLES.map((frame) => ({ key: TextureKey.PROPS, frame })),
      frameRate: SPARKLE_FRAME_RATE,
      repeat: -1,
      repeatDelay: SPARKLE_PAUSE_MS,
    });
  }

  map.terrain.forEach((tiles, row) =>
    tiles.forEach((_, column) => {
      const isChosen = pickVariant(column, row, SPARKLE_SPACING) === 0;
      if (!isChosen || !isOpenWater(map, column, row)) return;
      scene.add
        .sprite((column + 0.5) * TILE_SIZE, (row + 0.5) * TILE_SIZE, TextureKey.PROPS, EffectFrame.SPARKLES.at(-1))
        .setDepth(Depth.WATER_EFFECTS)
        .play({ key: SPARKLE_ANIMATION, delay: pickVariant(row, column, SPARKLE_PAUSE_MS) });
    }),
  );
};

const createChimneySmoke = (scene, house) => {
  scene.add
    .particles(
      house.column * TILE_SIZE + CHIMNEY.x,
      (house.row + 1) * TILE_SIZE + CHIMNEY.y,
      TextureKey.PROPS,
      {
        frame: EffectFrame.SMOKE,
        frequency: 700,
        lifespan: 3200,
        speedY: { min: -12, max: -8 },
        speedX: { min: 2, max: 6 },
        scale: { start: 0.5, end: 1.4 },
        alpha: { start: 0.7, end: 0 },
      },
    )
    .setDepth(Depth.AIR);
};

const createEmbers = (scene, fireplace) => {
  scene.add
    .particles(
      fireplace.column * TILE_SIZE + EMBERS.x,
      (fireplace.row + 1) * TILE_SIZE + EMBERS.y,
      TextureKey.PROPS,
      {
        frame: EffectFrame.GLINT,
        frequency: 260,
        lifespan: 900,
        speedY: { min: -18, max: -8 },
        speedX: { min: -6, max: 6 },
        scale: { start: 1, end: 0.3 },
        alpha: { start: 0.9, end: 0 },
      },
    )
    .setDepth((fireplace.row + 1) * TILE_SIZE);
};

export const createAmbience = (scene, map) => {
  createWaterSparkles(scene, map);
  map.props
    .filter(({ type }) => HOUSES.includes(type))
    .forEach((house) => createChimneySmoke(scene, house));
  map.props
    .filter(({ type }) => type === Prop.FIREPLACE)
    .forEach((fireplace) => createEmbers(scene, fireplace));
};
