import { TextureKey } from '../assets.js';
import { Direction } from '../domain/direction.js';
import { Activity } from '../domain/movement.js';
import { firstFigureFrame, firstVillagerFrame } from '../people/villagerSheets.js';

const SEQUENCES = Object.freeze({
  [Activity.IDLE]: Object.freeze({ frames: [0, 2, 0, 2, 0, 2, 1], frameRate: 2.5 }),
  [Activity.WALKING]: Object.freeze({ frames: [3, 0, 4, 0], frameRate: 6 }),
});

const registerAnimation = (animations, { textureKey, firstFrame, activity }) => {
  const key = `figure-${textureKey}-${activity}-${firstFrame}`;
  if (animations.exists(key)) return key;

  const { frames, frameRate } = SEQUENCES[activity];
  animations.create({
    key,
    frames: animations.generateFrameNumbers(textureKey, {
      frames: frames.map((frame) => firstFrame + frame),
    }),
    frameRate,
    repeat: -1,
  });
  return key;
};

const playFigure = (scene, sprite, { facing, ...figure }) => {
  sprite.play(registerAnimation(scene.anims, figure), true);
  sprite.setFlipX(facing === Direction.LEFT);
};

export const playVillagerAnimation = (scene, sprite, { npcId, activity, facing }) =>
  playFigure(scene, sprite, {
    textureKey: TextureKey.VILLAGERS,
    firstFrame: firstVillagerFrame(npcId, facing),
    activity,
    facing,
  });

export const playGrandfatherAnimation = (scene, sprite, { activity, facing }) =>
  playFigure(scene, sprite, {
    textureKey: TextureKey.GRANDFATHER,
    firstFrame: firstFigureFrame(facing),
    activity,
    facing,
  });
