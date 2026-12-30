import { TextureKey } from '../assets.js';
import { Depth } from '../scenes/depth.js';

const SLOW = 18;
const FOAM = 0xeafaff;

export const createWake = (scene, visualEffects) => {
  const foam = scene.add
    .particles(0, 0, TextureKey.BUBBLE, {
      frequency: 70,
      lifespan: 1300,
      tint: FOAM,
      speedX: { min: -7, max: 7 },
      speedY: { min: -4, max: 4 },
      x: { min: -12, max: 12 },
      y: { min: -2, max: 4 },
      scale: { start: 0.5, end: 1.1 },
      alpha: { start: 0.6, end: 0 },
      emitting: false,
    })
    .setDepth(Depth.WATER_EFFECTS);

  return {
    follow({ position, sprite }) {
      const { x, y } = sprite.body.velocity;
      const isMoving = Math.hypot(x, y) > SLOW && !visualEffects.isReduced;
      foam.setPosition(position.x - x * 0.14, position.y + 6 - y * 0.1);
      if (foam.emitting !== isMoving) foam.emitting = isMoving;
    },
  };
};
