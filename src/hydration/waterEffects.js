import { EffectFrame, TextureKey } from '../assets.js';
import { ItemId } from '../domain/items.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { liftProduce } from '../farming/actionEffects.js';
import { Gesture } from '../player/gestures.js';
import { Depth } from '../scenes/depth.js';

const DROP_COUNT = 10;
const MOUTH_HEIGHT = 10;
const DROPS = Object.freeze({
  frame: EffectFrame.DROP,
  lifespan: 520,
  speed: { min: 14, max: 42 },
  angle: { min: 215, max: 325 },
  gravityY: 150,
  alpha: { start: 1, end: 0 },
  emitting: false,
});

export const createWaterEffects = (scene, player) => {
  const drops = scene.add.particles(0, 0, TextureKey.PROPS, DROPS).setDepth(Depth.AIR);
  const splash = (x, y) => drops.explode(DROP_COUNT, x, y);

  return {
    showDrink() {
      const { x, y } = player.position;
      player.perform(Gesture.DRINK);
      splash(x, y - MOUTH_HEIGHT);
    },
    showFill() {
      const { column, row } = player.target;
      splash((column + 0.5) * TILE_SIZE, (row + 0.5) * TILE_SIZE);
      liftProduce(scene, player.position.x, player.position.y - MOUTH_HEIGHT, ItemId.CANTEEN);
    },
  };
};
