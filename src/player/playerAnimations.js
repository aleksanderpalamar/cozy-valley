import { FACINGS } from '../people/heroineSheets.js';
import { MOTIONS, framesOf } from '../people/motions.js';

export const animationKey = (activity, facing) => `player-${activity}-${facing}`;

export const registerPlayerAnimations = (animations) => {
  FACINGS.forEach((facing) =>
    Object.values(MOTIONS).forEach((motion) => {
      const key = animationKey(motion.activity, facing);
      if (animations.exists(key)) return;
      animations.create({
        key,
        frames: animations.generateFrameNumbers(motion.sheet, { frames: framesOf(motion, facing) }),
        frameRate: motion.frameRate,
        repeat: motion.repeat,
      });
    }),
  );
};
