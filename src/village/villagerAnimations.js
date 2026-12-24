import { TextureKey } from '../assets.js';
import { Direction } from '../domain/direction.js';
import { Activity } from '../domain/movement.js';
import { VILLAGER_ROWS } from './villagerSprites.js';

const FRAMES_PER_ROW = 5;
const VIEW_ROWS = Object.freeze({
  [Direction.DOWN]: 0,
  [Direction.UP]: 1,
  [Direction.RIGHT]: 2,
  [Direction.LEFT]: 2,
});
const SEQUENCES = Object.freeze({
  [Activity.IDLE]: Object.freeze({ frames: [0, 2, 0, 2, 0, 2, 1], frameRate: 2.5 }),
  [Activity.WALKING]: Object.freeze({ frames: [3, 0, 4, 0], frameRate: 6 }),
});

const animationKey = ({ npcId, activity, facing }) =>
  `villager-${npcId}-${activity}-${VIEW_ROWS[facing]}`;

const registerAnimation = (animations, villager) => {
  const key = animationKey(villager);
  if (animations.exists(key)) return key;

  const { frames, frameRate } = SEQUENCES[villager.activity];
  const firstFrame =
    (VILLAGER_ROWS[villager.npcId] + VIEW_ROWS[villager.facing]) * FRAMES_PER_ROW;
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
