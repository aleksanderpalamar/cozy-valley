import { describeSky } from '../time/sky.js';

const DAY_SKY = Object.freeze([0.66, 0.86, 0.96]);
const GLOW_SKY = Object.freeze([1, 0.68, 0.5]);
const NIGHT_SKY = Object.freeze([0.4, 0.48, 0.8]);
const CLOUDY_SKY = Object.freeze([0.76, 0.8, 0.86]);
const SUNSHINE = Object.freeze([1, 0.96, 0.78]);
const MOONSHINE = Object.freeze([0.86, 0.92, 1]);
const SKY_SHARE = 0.2;
const CALM_WAVE = 0.7;
const RAIN_WAVE = 1.5;
const WIND_WAVE = 0.6;
const SUN_GLINT = 0.2;
const MOON_GLINT = 0.16;
const SHINE_REACH = 70;
const STEPS_PER_SECOND = 8;

const mix = (from, to, amount) => from.map((value, index) => value + (to[index] - value) * amount);

export const UNDERGROUND = Object.freeze({
  sky: NIGHT_SKY,
  shine: MOONSHINE,
  skyShare: 0.06,
  wave: 0.5,
  glint: 0.02,
  shineX: 0,
});

export const readWaterMood = (clock, { cover, rain }, middleX) => {
  const { sun, moon, night, glow } = describeSky(clock);
  const clear = 1 - cover;
  const body = sun ?? moon;
  const colored = mix(mix(DAY_SKY, NIGHT_SKY, night), GLOW_SKY, glow * clear);
  return {
    sky: mix(colored, CLOUDY_SKY, cover * 0.6 * (1 - night)),
    shine: sun === null ? MOONSHINE : SUNSHINE,
    skyShare: SKY_SHARE,
    wave: CALM_WAVE + rain * RAIN_WAVE + cover * WIND_WAVE,
    glint: (sun === null ? MOON_GLINT : SUN_GLINT) * clear * (body === null ? 0 : body.height),
    shineX: middleX + (body === null ? 0 : Math.cos(body.progress * Math.PI) * SHINE_REACH),
  };
};

export const stepTime = (milliseconds, isStill) =>
  isStill ? 0 : Math.floor((milliseconds / 1000) * STEPS_PER_SECOND) / STEPS_PER_SECOND;
