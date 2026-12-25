import { TextureKey } from '../assets.js';
import { Direction } from '../domain/direction.js';
import { Activity } from '../domain/movement.js';
import { firstVillagerFrame } from '../people/villagerSheets.js';

const SEQUENCES = Object.freeze({
  [Activity.IDLE]: Object.freeze({ frames: [0, 2, 0, 2, 0, 2, 1], frameRate: 2.5 }),
  [Activity.WALKING]: Object.freeze({ frames: [3, 0, 4, 0], frameRate: 6 }),
});

const animationKey = ({ npcId, activity, facing }) =>
  `villager-${npcId}-${activity}-${firstVillagerFrame(npcId, facing)}`;

const registerAnimation = (animations, villager) => {
  const key = animationKey(villager);
  if (animations.exists(key)) return key;

  const { frames, frameRate } = SEQUENCES[villager.activity];
  const firstFrame = firstVillagerFrame(villager.npcId, villager.facing);
  animations.create({
    key,
    frames: animations.generateFrameNumbers(TextureKey.VILLAGERS, {
      frames: frames.map((frame) => firstFrame + frame),
    }),
    frameRate,
    repeat: -1,
  });
  return key;
};

export const playVillagerAnimation = (scene, sprite, villager) => {
  sprite.play(registerAnimation(scene.anims, villager), true);
  sprite.setFlipX(villager.facing === Direction.LEFT);
};
