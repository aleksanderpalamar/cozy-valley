import Phaser from 'phaser';
import { TextureKey } from '../assets.js';
import { airIn } from '../domain/climate/atmosphere.js';
import { Shelter } from '../domain/illumination/moods.js';
import { frameView, screenArea } from '../domain/illumination/viewArea.js';
import { createWaterFinder } from '../domain/illumination/waterArea.js';
import { UNDERGROUND, readWaterMood, stepTime } from '../domain/illumination/waterMood.js';
import { Depth } from '../scenes/depth.js';
import { betweenPipelines } from './gl/betweenPipelines.js';
import { createLightKit } from './lightKit.js';
import { createLightModel } from './lightModel.js';
import { drawCaustics } from './passes/causticsPass.js';
import { drawGlows, drawHalos } from './passes/glowPass.js';
import { drawLight, drawVeil } from './passes/lightPass.js';
import { drawRimLight, drawRims } from './passes/rimPass.js';
import { drawShadows } from './passes/shadowPass.js';
import { drawReflections, drawWater } from './passes/waterPass.js';
import { readWater } from './readWater.js';
import { createSilhouettes } from './silhouettes.js';
import { listStanding } from './standing.js';

const WATER_DEPTH = (Depth.TERRAIN + Depth.WATER_EFFECTS) / 2;
const PEOPLE = Object.freeze([TextureKey.PLAYER, TextureKey.VILLAGERS, TextureKey.SWIMMER]);
const CLEAR_BLUR = 0.4;
const CLOUD_BLUR = 1.8;

const isPerson = ({ texture }) => PEOPLE.includes(texture.key);
const isImmersed = ({ texture }) => texture.key === TextureKey.SWIMMER;
const floatsWith = (player) => (sprite) =>
  sprite.texture.key === TextureKey.ROWBOAT || (player.isAfloat && sprite === player.sprite);

export const createAdvancedLight = (scene, context) => {
  const { regionId, map, world, landscape, store, attire, effects, limits, place, player, onError } = context;
  const { gl } = scene.renderer;
  const model = createLightModel({ ...context, place });
  const water = readWater(scene.textures, map, attire.terrain);
  const isUnderwater = place.shelter === Shelter.UNDERWATER;
  const settings = { bufferScale: limits.bufferScale, occlusion: model.occlusion, water, isUnderwater };
  const kit = betweenPipelines(scene.renderer, () => createLightKit(gl, settings));
  const readers = { measure: createSilhouettes(), isPerson, isImmersed, isAfloat: floatsWith(player) };
  const isNearWater = createWaterFinder(map);
  const worldSize = [world.width, world.height];
  let shown = {};
  let frame = null;
  let hasRims = false;

  const guard = (paint) => (_renderer, camera, matrix) => {
    try {
      kit.painter.start();
      paint(camera, matrix);
      kit.painter.finish();
    } catch (error) {
      kit.painter.finish();
      onError(error);
    }
  };

  const readWaterState = (view) => {
    const { clock } = store.state;
    const middleX = view.rectangle.left + view.size.width / 2;
    const mood = place.isDark ? UNDERGROUND : readWaterMood(clock, airIn(regionId, store.state), middleX);
    return { ...mood, time: stepTime(scene.time.now, effects.isReduced) };
  };

  const readCaustics = ({ caustics }) => {
    if (!isUnderwater) return null;
    const { glTexture } = scene.textures.get(TextureKey.CAUSTICS).source[0];
    return { ...caustics, texture: glTexture.webGLTexture, time: stepTime(scene.time.now, effects.isReduced) };
  };

  const compose = (camera) => {
    const view = frameView(camera.worldView);
    const { cover } = airIn(regionId, store.state);
    const { mood, walls, beams } = model;
    kit.fit(view.size);
    frame = {
      ...view,
      figures: listStanding(scene, view.rectangle, readers),
      walls,
      beams,
      lights: model.lightsIn(view.rectangle),
      world: worldSize,
      tint: mood.tint,
      sky: mood.sky,
      blur: CLEAR_BLUR + cover * CLOUD_BLUR,
      isNearWater,
      water: water === null ? null : readWaterState(view),
      caustics: readCaustics(mood),
    };
    drawShadows(kit, frame);
    drawGlows(kit, frame);
    drawLight(kit, frame);
    drawCaustics(kit, frame);
    drawHalos(kit, frame);
    if (water !== null) drawReflections(kit, frame);
    hasRims = drawRims(kit, frame);
  };

  const onScreen = (matrix) => {
    const { width, height } = scene.renderer;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    return { ...frame, screen: screenArea(matrix, { width, height }) };
  };

  const below = scene.add.extern().setDepth(WATER_DEPTH);
  below.render = guard((camera, matrix) => {
    compose(camera);
    if (water !== null) drawWater(kit, onScreen(matrix));
  });
  const above = scene.add.extern().setDepth(Depth.DARKNESS);
  above.render = guard((_camera, matrix) => {
    if (frame === null) return;
    const view = onScreen(matrix);
    drawVeil(kit, view);
    if (hasRims) drawRimLight(kit, view);
  });

  return {
    update() {
      const { clock, quests, exploration } = store.state;
      const land = landscape.current;
      const minute = Math.floor(clock.minutes);
      const isReshaped = land !== shown.land && model.reshape(land);
      if (isReshaped) betweenPipelines(scene.renderer, () => kit.writeOcclusion(model.occlusion.shades));
      const isSame = shown.minute === minute && shown.quests === quests && shown.exploration === exploration;
      if (land === shown.land && isSame) return;
      model.refreshMood(store.state, land);
      shown = { land, minute, quests, exploration };
    },
    get tracedLights() {
      return model.tracedLights;
    },
    destroy() {
      [below, above].forEach((layer) => layer.destroy());
      betweenPipelines(scene.renderer, kit.destroy);
    },
  };
};

export const canUseAdvancedLight = (renderer) => renderer?.type === Phaser.WEBGL;
