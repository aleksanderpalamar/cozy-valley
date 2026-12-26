import { EffectFrame, TextureKey } from '../assets.js';
import { FarmAction } from '../domain/farmActions.js';
import { ItemId } from '../domain/items.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { Depth } from '../scenes/depth.js';
import { createWateringCan } from './wateringCan.js';
import { poseWateringCan } from './wateringPose.js';

const BURSTS = Object.freeze({
  [FarmAction.TILL]: Object.freeze({ frame: EffectFrame.DIRT, count: 9 }),
  [FarmAction.PLANT]: Object.freeze({ frame: EffectFrame.DIRT, count: 4 }),
  [FarmAction.LEVEL]: Object.freeze({ frame: EffectFrame.DIRT, count: 9 }),
  [FarmAction.HARVEST]: Object.freeze({ frame: EffectFrame.GLINT, count: 10 }),
});

const TOOLS = Object.freeze({
  [FarmAction.TILL]: Object.freeze({ itemId: ItemId.HOE, from: 50, to: -45 }),
  [FarmAction.LEVEL]: Object.freeze({ itemId: ItemId.PICKAXE, from: 50, to: -45 }),
});

const WATERING = Object.freeze({ tiltMs: 120, pourMs: 320, fallMs: 260 });

const BURST_MOTION = Object.freeze({
  lifespan: 420,
  speed: { min: 18, max: 55 },
  angle: { min: 200, max: 340 },
  gravityY: 170,
  alpha: { start: 1, end: 0 },
  emitting: false,
});

const createBursts = (scene) =>
  Object.fromEntries(
    Object.entries(BURSTS).map(([action, { frame, count }]) => {
      const emitter = scene.add
        .particles(0, 0, TextureKey.PROPS, { ...BURST_MOTION, frame })
        .setDepth(Depth.AIR);
      return [action, (x, y) => emitter.explode(count, x, y)];
    }),
  );

const addItemImage = (scene, x, y, itemId) =>
  scene.add.image(x, y, TextureKey.ITEMS, ITEM_CATALOG[itemId].icon).setDepth(Depth.AIR);

export const swingTool = (scene, x, y, { itemId, from, to }) => {
  const tool = addItemImage(scene, x + TILE_SIZE / 2, y, itemId).setOrigin(0.7, 0.9).setAngle(from);
  scene.tweens.add({
    targets: tool,
    angle: to,
    duration: 180,
    hold: 120,
    ease: 'Back.easeOut',
    onComplete: () => tool.destroy(),
  });
};

export const liftProduce = (scene, x, y, itemId) => {
  const produce = addItemImage(scene, x, y - TILE_SIZE / 2, itemId);
  scene.tweens.add({
    targets: produce,
    y: y - TILE_SIZE * 2,
    alpha: { from: 1, to: 0 },
    duration: 900,
    ease: 'Cubic.easeIn',
    onComplete: () => produce.destroy(),
  });
};

export const createActionEffects = (scene) => {
  const bursts = createBursts(scene);
  const wateringCan = createWateringCan(scene, WATERING);

  return {
    play({ action, harvested }, { column, row }, facing) {
      const x = (column + 0.5) * TILE_SIZE;
      const y = (row + 0.5) * TILE_SIZE;
      const tool = TOOLS[action];

      if (action === FarmAction.WATER) wateringCan.water(poseWateringCan({ x, y }, facing));
      bursts[action]?.(x, y);
      if (tool) swingTool(scene, x, y, tool);
      if (harvested) liftProduce(scene, x, y, harvested);
    },
  };
};
