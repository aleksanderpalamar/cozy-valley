import { EffectFrame, TextureKey } from '../assets.js';
import { Prop } from '../domain/props.js';
import { TILE_SIZE, Terrain } from '../domain/terrain.js';
import { pickVariant } from '../domain/variation.js';
import { Depth } from './depth.js';
import { SPARKLE_ANIMATION, SPARKLE_PAUSE_MS, registerSparkle } from './sparkle.js';

const SPARKLE_SPACING = 5;
const HOUSES = Object.freeze([
  Prop.HOUSE,
  Prop.SHOP,
  Prop.ROSE_COTTAGE,
  Prop.TEAL_COTTAGE,
  Prop.SLATE_COTTAGE,
  Prop.LILAC_COTTAGE,
]);
const EMBERS = Object.freeze({
  [Prop.FIREPLACE]: Object.freeze({ x: 24, y: -10 }),
  [Prop.CAMPFIRE]: Object.freeze({ x: 8, y: -10 }),
});
const WATERS = Object.freeze([Terrain.WATER, Terrain.SEA, Terrain.CAVE_WATER]);
const FOAM_ANIMATION = 'sea-foam';
const FOAM_SPACING = 3;
const CHIMNEY = Object.freeze({ x: 81, y: -112 });

const isOpenWater = (map, column, row) =>
  [0, 1, -1].every((offset) => WATERS.includes(map.terrain[row + offset]?.[column]));

const isShoreline = (map, column, row) =>
  map.terrain[row][column] === Terrain.SEA && map.terrain[row - 1]?.[column] === Terrain.SAND;

const createWaterSparkles = (scene, map) => {
  registerSparkle(scene.anims);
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

const createFoam = (scene, map) => {
  if (!scene.anims.exists(FOAM_ANIMATION)) {
    scene.anims.create({
      key: FOAM_ANIMATION,
      frames: EffectFrame.FOAM.map((frame) => ({ key: TextureKey.PROPS, frame })),
      frameRate: 2,
      yoyo: true,
      repeat: -1,
    });
  }
  map.terrain.forEach((tiles, row) =>
    tiles.forEach((_, column) => {
      const isChosen = pickVariant(column, row, FOAM_SPACING) === 0;
      if (!isChosen || !isShoreline(map, column, row)) return;
      scene.add
        .sprite((column + 0.5) * TILE_SIZE, (row + 0.75) * TILE_SIZE, TextureKey.PROPS, EffectFrame.FOAM[0])
        .setDepth(Depth.WATER_EFFECTS)
        .play({ key: FOAM_ANIMATION, delay: pickVariant(row, column, SPARKLE_PAUSE_MS) });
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

const createEmbers = (scene, fire) => {
  const { x, y } = EMBERS[fire.type];
  scene.add
    .particles(
      fire.column * TILE_SIZE + x,
      (fire.row + 1) * TILE_SIZE + y,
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
    .setDepth((fire.row + 1) * TILE_SIZE);
};

export const createAmbience = (scene, map) => {
  createWaterSparkles(scene, map);
  createFoam(scene, map);
  map.props
    .filter(({ type }) => HOUSES.includes(type))
    .forEach((house) => createChimneySmoke(scene, house));
  map.props
    .filter(({ type }) => type in EMBERS)
    .forEach((fire) => createEmbers(scene, fire));
};
