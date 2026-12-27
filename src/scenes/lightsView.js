import Phaser from 'phaser';
import { EffectFrame, TextureKey } from '../assets.js';
import { isGathered } from '../domain/exploration.js';
import { GATHERABLES, toSpotId } from '../domain/gathering.js';
import { Prop } from '../domain/props.js';
import { resolveLights } from '../domain/regionLights.js';
import { shadeOf } from './cave/caveLook.js';
import { createDarkness } from './darkness.js';
import { Depth } from './depth.js';

const GLOW_RADIUS = 64;
const NIGHT_GLOW = Object.freeze({ alpha: 0.2, pulse: 0.06, size: 1 });
const DAY_GLOW = Object.freeze({ alpha: 0.12, pulse: 0.05, size: 0.6 });
const PULSE_MS = 900;
const LIT_FRAMES = Object.freeze({
  [Prop.BRAZIER]: 'brazier-1',
  [Prop.CAVE_LAMP]: 'cave-lamp-1',
});

const createGlow = (scene, { x, y, radius, color }, size) =>
  scene.add
    .image(x, y, TextureKey.PROPS, EffectFrame.GLOW)
    .setScale((radius * size) / GLOW_RADIUS)
    .setTint(color)
    .setBlendMode(Phaser.BlendModes.ADD)
    .setDepth(Depth.LIGHT);

export const createLightsView = (scene, { regionId, map, world, props, player, store, isDark }) => {
  const darkness = isDark ? createDarkness(scene, world, shadeOf(regionId)) : null;
  const { alpha, pulse, size } = isDark ? NIGHT_GLOW : DAY_GLOW;
  let glows = [];
  let shownKey = null;

  const isShining = ({ type, ...position }) =>
    !(type in GATHERABLES) || !isGathered(store.state, toSpotId(regionId, position));

  const rebuild = () => {
    const lights = resolveLights(map, store.state).filter(isShining);
    glows.forEach((glow) => glow.destroy());
    glows = lights.map((light) => createGlow(scene, light, size));
    lights
      .filter(({ type }) => type in LIT_FRAMES)
      .forEach((light) => props.find(light).setFrame(LIT_FRAMES[light.type]));
    darkness?.setLights(lights);
  };

  return {
    update() {
      const { quests, exploration } = store.state;
      const key = JSON.stringify([quests, exploration.facts.length, Object.keys(exploration.gathered)]);
      if (key !== shownKey) {
        shownKey = key;
        rebuild();
      }
      const glowAlpha = alpha + Math.sin(scene.time.now / PULSE_MS) * pulse;
      glows.forEach((glow) => glow.setAlpha(glowAlpha));
      darkness?.render(player.position);
    },
  };
};
