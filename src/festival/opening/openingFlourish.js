import { EffectFrame, TextureKey, WeatherFrame } from '../../assets.js';
import { FestivalId } from '../../domain/festival/festivalIds.js';
import { Depth } from '../../scenes/depth.js';

const MARGIN = 40;

const falling = (frame, details) =>
  Object.freeze({
    texture: TextureKey.WEATHER,
    frame,
    lifespan: 6_000,
    frequency: 45,
    scale: 1.5,
    speedX: Object.freeze({ min: -10, max: 22 }),
    speedY: Object.freeze({ min: 14, max: 30 }),
    rotate: Object.freeze({ min: 0, max: 270 }),
    ...details,
  });

const glinting = (tint, details) =>
  Object.freeze({
    texture: TextureKey.PROPS,
    frame: EffectFrame.GLINT,
    tint,
    lifespan: 3_200,
    frequency: 110,
    speedX: Object.freeze({ min: -5, max: 5 }),
    speedY: Object.freeze({ min: -14, max: -4 }),
    ...details,
  });

const FLOURISHES = Object.freeze({
  [FestivalId.FIRST_FLOWERS]: falling(WeatherFrame.PETAL),
  [FestivalId.SUN_ARRIVAL]: glinting(0xffe9a3),
  [FestivalId.HARVEST]: falling(WeatherFrame.LEAVES, {
    speedX: Object.freeze({ min: -26, max: -6 }),
  }),
  [FestivalId.LIGHTS]: glinting(0xffc36b),
});

export const scatterFlourish = (scene, { festivalId }) => {
  const camera = scene.cameras.main;
  const { texture, ...config } = FLOURISHES[festivalId];
  const spread = (middle, size) => middle + (Math.random() - 0.5) * (size + 2 * MARGIN);
  return scene.add
    .particles(0, 0, texture, {
      ...config,
      x: { onEmit: () => spread(camera.midPoint.x, camera.displayWidth) },
      y: { onEmit: () => spread(camera.midPoint.y, camera.displayHeight) },
      alpha: { values: [0, 1, 1, 0] },
      advance: config.lifespan,
    })
    .setDepth(Depth.WEATHER);
};
