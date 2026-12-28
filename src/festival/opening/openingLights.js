import Phaser from 'phaser';
import { EffectFrame, TextureKey } from '../../assets.js';
import { FestivalId } from '../../domain/festival/festivalIds.js';
import { FestiveProp } from '../../domain/festival/festiveProps.js';
import { TILE_SIZE } from '../../domain/terrain.js';
import { Depth } from '../../scenes/depth.js';

const LANTERN_TYPES = Object.freeze([
  FestiveProp.LIGHT_STRING,
  FestiveProp.LANTERN_RACK,
  FestiveProp.LIT_RACK,
  FestiveProp.SNOW_LANTERN,
  FestiveProp.DANCE_FIRE,
]);
const GLOW = Object.freeze({ tint: 0xff9a3c, scale: 0.4, alpha: 0.26 });
const FIRST_LIGHT_MS = 1_200;
const BETWEEN_LIGHTS_MS = 260;
const KINDLING_MS = 700;

const createGlow = (scene, { column, row }) =>
  scene.add
    .image((column + 0.5) * TILE_SIZE, row * TILE_SIZE, TextureKey.PROPS, EffectFrame.GLOW)
    .setTint(GLOW.tint)
    .setScale(GLOW.scale)
    .setAlpha(GLOW.alpha)
    .setBlendMode(Phaser.BlendModes.ADD)
    .setDepth(Depth.LIGHT);

export const kindleLights = (scene, props, festivalId, { isReduced }) => {
  if (festivalId !== FestivalId.LIGHTS) return [];
  const glows = props
    .filter(({ type }) => LANTERN_TYPES.includes(type))
    .sort((first, second) => first.column - second.column)
    .map((lantern) => createGlow(scene, lantern));
  if (isReduced) return glows;
  glows.forEach((glow, order) => {
    glow.setAlpha(0);
    scene.tweens.add({
      targets: glow,
      alpha: GLOW.alpha,
      delay: FIRST_LIGHT_MS + order * BETWEEN_LIGHTS_MS,
      duration: KINDLING_MS,
    });
  });
  return glows;
};
