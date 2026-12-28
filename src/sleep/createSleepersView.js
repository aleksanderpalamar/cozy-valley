import { TextureKey } from '../assets.js';
import { Prop } from '../domain/props.js';
import { SNORE_FRAME, sleeperFrames } from './sleeperSheet.js';

const RISE_ABOVE_BED = 3;
const BREATHS_PER_SECOND = 1.2;
const APPEAR_MS = 500;
const SNORES = Object.freeze({ count: 2, delayMs: 1300, durationMs: 2600, rise: 16, drift: 7 });
const PILLOW = Object.freeze({ x: 10, y: -18 });

const breathe = (scene, npcId) => {
  const key = `asleep-${npcId}`;
  if (!scene.anims.exists(key)) {
    const frames = scene.anims.generateFrameNumbers(TextureKey.SLEEPERS, { frames: sleeperFrames(npcId) });
    scene.anims.create({ key, frames, frameRate: BREATHS_PER_SECOND, repeat: -1 });
  }
  return key;
};

const createSnores = (scene, { x, y, depth }) =>
  Array.from({ length: SNORES.count }, (_, index) => {
    const snore = scene.add.image(x + PILLOW.x, y + PILLOW.y, TextureKey.SLEEPERS, SNORE_FRAME);
    snore.setDepth(depth).setAlpha(0);
    scene.tweens.add({
      targets: snore,
      x: snore.x + SNORES.drift,
      y: snore.y - SNORES.rise,
      alpha: { from: 0.9, to: 0 },
      delay: index * SNORES.delayMs,
      duration: SNORES.durationMs,
      repeat: -1,
    });
    return snore;
  });

const tuckIn = (scene, npcId, bed) => {
  const { x, y } = bed.getCenter();
  const place = { x, y: y - RISE_ABOVE_BED, depth: bed.depth + 1 };
  const body = scene.add.sprite(place.x, place.y, TextureKey.SLEEPERS).setDepth(place.depth);
  body.play(breathe(scene, npcId));
  scene.tweens.add({ targets: body, alpha: { from: 0, to: 1 }, duration: APPEAR_MS });
  return { body, snores: createSnores(scene, place) };
};

export const createSleepersView = (scene, { props, visualEffects }) => {
  const figures = new Map();

  const wake = (npcId) => {
    const { body, snores } = figures.get(npcId);
    [body, ...snores].forEach((image) => {
      scene.tweens.killTweensOf(image);
      image.destroy();
    });
    figures.delete(npcId);
  };

  const settle = ({ npcId, bed }) => {
    const sprite = props.findOf(Prop.BED, bed);
    if (!figures.has(npcId) && sprite !== null) figures.set(npcId, tuckIn(scene, npcId, sprite));
  };

  return {
    render(sleepers) {
      const asleep = new Set(sleepers.map(({ npcId }) => npcId));
      [...figures.keys()].filter((npcId) => !asleep.has(npcId)).forEach(wake);
      sleepers.forEach(settle);
      figures.forEach(({ snores }) =>
        snores.forEach((snore) => snore.setVisible(!visualEffects.isReduced)),
      );
    },
  };
};
