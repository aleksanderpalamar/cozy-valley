import { EffectFrame, TextureKey } from '../assets.js';
import { ItemId } from '../domain/items.js';
import { Prop } from '../domain/props.js';
import { STRUCTURES } from '../domain/structures.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { liftProduce, swingTool } from '../farming/actionEffects.js';
import { Depth } from '../scenes/depth.js';

const SWING = Object.freeze({ from: 50, to: -45 });
const HIT_COUNT = 7;
const LEAF_COUNT = 12;
const LIFT_GAP_MS = 160;
const LEAFY = Object.freeze([Prop.TREE, Prop.BUSH, Prop.WEED_DENSE, Prop.WEED_THICKET]);
const BURST = Object.freeze({
  lifespan: 480,
  speed: { min: 20, max: 62 },
  angle: { min: 200, max: 340 },
  gravityY: 170,
  alpha: { start: 1, end: 0 },
  emitting: false,
});
const LEAF_FALL = Object.freeze({
  ...BURST,
  frame: EffectFrame.LEAF,
  lifespan: 900,
  speed: { min: 8, max: 34 },
  angle: { min: 0, max: 360 },
  gravityY: 45,
});
const HIT_FRAMES = Object.freeze({
  [ItemId.HOE]: EffectFrame.DIRT,
  [ItemId.AXE]: EffectFrame.CHIP,
  [ItemId.PICKAXE]: EffectFrame.SHARD,
});
const BUILDING_PROPS = Object.freeze(Object.values(STRUCTURES).map(({ prop }) => prop));

const shake = (scene, sprite) => {
  const x = sprite.getData('restX') ?? sprite.x;
  sprite.setData('restX', x).setX(x);
  scene.tweens.killTweensOf(sprite);
  scene.tweens.add({
    targets: sprite,
    x: { from: x - 1.5, to: x + 1.5 },
    duration: 45,
    yoyo: true,
    repeat: 2,
    onComplete: () => sprite.setX(x),
  });
};

const topple = (scene, sprite, side) => {
  const falling = scene.add
    .image(sprite.x, sprite.y, sprite.texture.key, sprite.frame.name)
    .setOrigin(0.5, 1)
    .setDepth(sprite.depth);
  scene.tweens.add({
    targets: falling,
    angle: 82 * side,
    alpha: { value: 0, delay: 420, duration: 220 },
    duration: 520,
    ease: 'Quad.easeIn',
    onComplete: () => falling.destroy(),
  });
};

const vanish = (scene, sprite) => {
  const fading = scene.add
    .image(sprite.x, sprite.y, sprite.texture.key, sprite.frame.name)
    .setOrigin(0.5, 1)
    .setDepth(sprite.depth);
  scene.tweens.add({
    targets: fading,
    alpha: 0,
    scaleY: 0.6,
    duration: 220,
    onComplete: () => fading.destroy(),
  });
};

export const createHarvestEffects = (scene, { props, player }) => {
  const hits = Object.fromEntries(
    Object.entries(HIT_FRAMES).map(([itemId, frame]) => [
      itemId,
      scene.add.particles(0, 0, TextureKey.PROPS, { ...BURST, frame }).setDepth(Depth.AIR),
    ]),
  );
  const leaves = scene.add.particles(0, 0, TextureKey.PROPS, LEAF_FALL).setDepth(Depth.AIR);

  const liftYields = (x, y, yields) =>
    yields.forEach(({ itemId }, index) =>
      scene.time.delayedCall(index * LIFT_GAP_MS, () => liftProduce(scene, x, y, itemId)),
    );

  const finish = ({ type }, sprite) => {
    if (type !== Prop.TREE) {
      vanish(scene, sprite);
      return;
    }
    topple(scene, sprite, player.position.x < sprite.x ? 1 : -1);
  };

  return {
    play({ prop, tool, remaining, yields }, { column, row }) {
      const x = (column + 0.5) * TILE_SIZE;
      const y = (row + 0.5) * TILE_SIZE;
      const sprite = props.find(prop);
      swingTool(scene, x, y, { itemId: tool, ...SWING });
      hits[tool].explode(HIT_COUNT, x, y);
      if (!sprite) return;
      if (LEAFY.includes(prop.type)) {
        leaves.explode(LEAF_COUNT, sprite.x, sprite.y - sprite.height * 0.6);
      }
      if (remaining > 0) {
        shake(scene, sprite);
        return;
      }
      finish(prop, sprite);
      liftYields(x, y, BUILDING_PROPS.includes(prop.type) ? yields.slice(0, 1) : yields);
    },
  };
};
