import { EffectFrame, TextureKey } from '../assets.js';
import { ItemId } from '../domain/items.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { Depth } from '../scenes/depth.js';

const DROP_EVERY_MS = 45;
const STREAM = Object.freeze({
  frame: EffectFrame.DROP,
  speedX: { min: -7, max: 7 },
  speedY: { min: 10, max: 24 },
  gravityY: 110,
  alpha: { start: 1, end: 0.4 },
  emitting: false,
});

export const createWateringCan = (scene, { tiltMs, pourMs, fallMs }) => {
  const stream = scene.add
    .particles(0, 0, TextureKey.PROPS, { ...STREAM, lifespan: fallMs })
    .setDepth(Depth.AIR);

  const tilt = (can, angle, onComplete) =>
    scene.tweens.add({
      targets: can,
      angle,
      duration: tiltMs,
      ease: 'Sine.easeInOut',
      onComplete,
    });

  const pour = (can, spout) => {
    scene.time.addEvent({
      delay: DROP_EVERY_MS,
      repeat: Math.floor(pourMs / DROP_EVERY_MS),
      callback: () => stream.emitParticleAt(spout.x, spout.y),
    });
    scene.time.delayedCall(pourMs, () => tilt(can, 0, () => can.destroy()));
  };

  return {
    water({ can: place, spout, isFlipped, angle }) {
      const can = scene.add
        .image(place.x, place.y, TextureKey.ITEMS, ITEM_CATALOG[ItemId.WATERING_CAN].icon)
        .setFlipX(isFlipped)
        .setDepth(Depth.AIR);
      tilt(can, angle, () => pour(can, spout));
    },
  };
};
