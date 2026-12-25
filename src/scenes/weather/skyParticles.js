import { TextureKey, WeatherFrame } from '../../assets.js';
import { Season } from '../../domain/time/calendar.js';
import { Depth } from '../depth.js';

const VIEW_AREA = 100_000;
const MARGIN = 32;

const RAIN = Object.freeze({
  rate: 330,
  config: Object.freeze({
    frame: WeatherFrame.RAIN,
    lifespan: 300,
    speedY: 420,
    speedX: -80,
    alpha: { min: 0.55, max: 0.9 },
  }),
});
const SPLASH = Object.freeze({
  rate: 90,
  config: Object.freeze({
    frame: WeatherFrame.SPLASHES,
    lifespan: 180,
    alpha: { start: 0.8, end: 0 },
  }),
});
const SNOW = Object.freeze({
  rate: 58,
  config: Object.freeze({
    frame: WeatherFrame.FLAKES,
    lifespan: 4200,
    speedY: { min: 20, max: 38 },
    speedX: { min: -14, max: 8 },
    alpha: { values: [0, 1, 1, 0] },
  }),
});

const drifting = (rate, frame, speeds) =>
  Object.freeze({
    rate,
    config: Object.freeze({
      frame,
      lifespan: 5200,
      rotate: { min: 0, max: 270 },
      alpha: { values: [0, 1, 1, 0] },
      ...speeds,
    }),
  });

const SEASON_DRIFT = Object.freeze({
  [Season.SPRING]: drifting(1.6, WeatherFrame.PETAL, {
    speedY: { min: 8, max: 16 },
    speedX: { min: 10, max: 24 },
  }),
  [Season.SUMMER]: drifting(1.2, WeatherFrame.POLLEN, {
    speedY: { min: -8, max: 4 },
    speedX: { min: -6, max: 10 },
  }),
  [Season.AUTUMN]: drifting(3.2, WeatherFrame.LEAVES, {
    speedY: { min: 14, max: 28 },
    speedX: { min: -26, max: -6 },
  }),
});

const createEmitter = (scene, { rate, config }) => {
  const camera = scene.cameras.main;
  const { worldView } = camera;
  const spread = (start, size) => start - MARGIN + Math.random() * (size + 2 * MARGIN);
  const emitter = scene.add
    .particles(0, 0, TextureKey.WEATHER, {
      ...config,
      x: { onEmit: () => spread(worldView.x, worldView.width) },
      y: { onEmit: () => spread(worldView.y, worldView.height) },
      emitting: false,
    })
    .setDepth(Depth.WEATHER);

  return {
    setStrength(strength) {
      const area = (worldView.width * worldView.height) / VIEW_AREA;
      const perSecond = rate * area * strength;
      emitter.emitting = perSecond > 0;
      if (perSecond > 0) emitter.frequency = 1000 / perSecond;
    },
  };
};

const createSeasonDrift = (scene) => {
  const emitters = new Map();
  const find = (season) => {
    if (!emitters.has(season)) emitters.set(season, createEmitter(scene, SEASON_DRIFT[season]));
    return emitters.get(season);
  };
  return {
    show(season, strength) {
      emitters.forEach((emitter, known) => known !== season && emitter.setStrength(0));
      if (season in SEASON_DRIFT) find(season).setStrength(strength);
    },
  };
};

export const createSkyParticles = (scene) => ({
  rain: createEmitter(scene, RAIN),
  splash: createEmitter(scene, SPLASH),
  snow: createEmitter(scene, SNOW),
  drift: createSeasonDrift(scene),
});
