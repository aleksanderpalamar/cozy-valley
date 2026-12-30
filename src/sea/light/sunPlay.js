import Phaser from 'phaser';
import { TextureKey } from '../../assets.js';
import { readUnderwater } from '../../domain/illumination/underwaterLight.js';
import { findSunwells } from '../../domain/illumination/sunwells.js';
import { Depth } from '../../scenes/depth.js';

const WEBS = Object.freeze([
  Object.freeze({ depth: Depth.GROUND_DECORATION + 0.5, alpha: 0.26, drift: Object.freeze({ x: 5, y: 3 }), scale: 1 }),
  Object.freeze({ depth: Depth.GROUND_DECORATION + 0.6, alpha: 0.18, drift: Object.freeze({ x: -4, y: 5 }), scale: 1.5 }),
  Object.freeze({ depth: Depth.CLOUD_SHADOW, alpha: 0.07, drift: Object.freeze({ x: 5, y: 3 }), scale: 1 }),
]);
const SHAFT = Object.freeze({ alpha: 0.36, sway: 0.1, speed: 0.5, every: 2 });
const STEPS_PER_SECOND = 10;

const toColor = (channels) => Phaser.Display.Color.GetColor(...channels.map((channel) => Math.round(channel * 255)));

const createWebs = (scene, { width, height }) =>
  WEBS.map(({ depth, alpha, drift, scale }) => ({
    alpha,
    drift,
    image: scene.add
      .tileSprite(0, 0, width, height, TextureKey.CAUSTICS)
      .setOrigin(0)
      .setTileScale(scale)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(depth),
  }));

const createShafts = (scene, map) =>
  findSunwells(map)
    .filter((_, index) => index % SHAFT.every === 0)
    .map(({ x, y, width }, index) => ({
      phase: index * 1.7,
      image: scene.add
        .image(x, y - 40, TextureKey.SUN_SHAFT)
        .setOrigin(0.8, 0)
        .setScale(width / 26, 1)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(Depth.LIGHT),
    }));

export const createSunPlay = (scene, { map, world, store, depth, effects }) => {
  const webs = createWebs(scene, world);
  const shafts = createShafts(scene, map);
  const parts = [...webs, ...shafts];
  let shownMinute = null;
  let light = null;
  let isShown = true;

  const paint = () => {
    const { clock } = store.state;
    if (clock.minutes === shownMinute) return;
    shownMinute = clock.minutes;
    light = readUnderwater(store.state, depth);
    parts.forEach(({ image }) => image.setTint(toColor(light.color)));
  };

  const drift = (seconds) =>
    webs.forEach(({ image, alpha, drift: { x, y } }) =>
      image.setTilePosition(Math.round(seconds * x), Math.round(seconds * y)).setAlpha(alpha * light.caustics),
    );

  const sway = (seconds) =>
    shafts.forEach(({ image, phase }) =>
      image.setAlpha(light.caustics * (SHAFT.alpha + Math.sin(seconds * SHAFT.speed + phase) * SHAFT.sway)),
    );

  return {
    setShown(next) {
      isShown = next;
      parts.forEach(({ image }) => image.setVisible(next));
    },
    update() {
      if (!isShown) return;
      paint();
      const seconds = effects.isReduced ? 0 : Math.floor((scene.time.now / 1000) * STEPS_PER_SECOND) / STEPS_PER_SECOND;
      drift(seconds);
      sway(seconds);
    },
  };
};
