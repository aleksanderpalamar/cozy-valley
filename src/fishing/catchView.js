import { EffectFrame, TextureKey } from '../assets.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { Depth } from '../scenes/depth.js';
import { CATCH_SECONDS, LEAP_SECONDS, isLeaping, poseCatch } from './catchMotion.js';

const SHINE = Object.freeze({ color: 0xffe9a3, rays: 8, near: 11, far: 17 });
const DRIP = Object.freeze({
  frame: EffectFrame.DROP,
  lifespan: 380,
  speed: { min: 6, max: 26 },
  gravityY: 190,
  alpha: { start: 0.9, end: 0 },
  emitting: false,
});
const GLINTS = Object.freeze({
  frame: EffectFrame.GLINT,
  lifespan: 620,
  speed: { min: 22, max: 52 },
  scale: { start: 1, end: 0.3 },
  alpha: { start: 1, end: 0 },
  emitting: false,
});

export const createCatchView = (scene, { player, visualEffects }) => {
  const shine = scene.add.graphics().setDepth(Depth.AIR);
  const fish = scene.add.image(0, 0, TextureKey.ITEMS).setDepth(Depth.AIR).setVisible(false);
  const drip = scene.add.particles(0, 0, TextureKey.PROPS, DRIP).setDepth(Depth.AIR);
  const glints = scene.add.particles(0, 0, TextureKey.PROPS, GLINTS).setDepth(Depth.AIR);
  let current = null;

  const drawShine = ({ x, y, alpha }, age) => {
    shine.clear();
    if (isLeaping(age)) return;
    const turn = visualEffects.isReduced ? 0 : Math.floor(age * 6) * 0.13;
    shine.fillStyle(SHINE.color, alpha * 0.85);
    for (let ray = 0; ray < SHINE.rays; ray += 1) {
      const angle = (ray / SHINE.rays) * Math.PI * 2 + turn;
      const far = ray % 2 === 0 ? SHINE.far : SHINE.far - 3;
      for (let reach = SHINE.near; reach < far; reach += 1) {
        shine.fillRect(Math.round(x + Math.cos(angle) * reach), Math.round(y + Math.sin(angle) * reach), 1, 1);
      }
    }
  };

  const clear = () => {
    current = null;
    fish.setVisible(false);
    shine.clear();
  };

  return {
    show(itemId, water) {
      current = { water, age: visualEffects.isReduced ? LEAP_SECONDS : 0 };
      fish.setFrame(ITEM_CATALOG[itemId].icon).setVisible(true);
    },
    clear,
    update(seconds) {
      if (current === null) return;
      const before = current.age;
      const age = before + seconds;
      if (age >= CATCH_SECONDS) {
        clear();
        return;
      }
      current = { ...current, age };
      const pose = poseCatch(age, current.water, player.position);
      fish.setPosition(pose.x, pose.y).setAngle(pose.angle).setScale(pose.scale).setAlpha(pose.alpha);
      if (isLeaping(age)) drip.explode(1, pose.x, pose.y);
      if (isLeaping(before) && !isLeaping(age)) glints.explode(12, pose.x, pose.y);
      drawShine(pose, age);
    },
  };
};
