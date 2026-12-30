import { airIn } from '../climate/atmosphere.js';
import { shadeTint } from '../climate/skyTint.js';
import { RegionId } from '../regionIds.js';
import { seasonOf } from '../time/calendar.js';
import { resolveDaylight } from '../time/daylight.js';
import { describeSky } from '../time/sky.js';
import { readSkyLight } from './skyLight.js';

const FULL = 255;
const SWALLOWED_PER_METER = Object.freeze([0.06, 0.02, 0.01]);
const LEAST_KEPT = Object.freeze([0.42, 0.46, 0.6]);
const SHADOWS_FADE = 0.06;
const SUN_FADES = 0.05;
const SUNLIGHT = Object.freeze([0.86, 1, 0.94]);
const MOONLIGHT = Object.freeze([0.5, 0.72, 1]);
const MOON_SHARE = 0.3;
const CLOUD_LOSS = 0.85;
const CAUSTICS = 0.8;
const BEAMS = 0.46;
const LANTERN_FROM = 0.35;

const keepLight = (depth) =>
  SWALLOWED_PER_METER.map((loss, index) => LEAST_KEPT[index] + (1 - LEAST_KEPT[index]) * Math.exp(-loss * depth));

const WARMTH_KEPT = 0.3;
const COOL = Object.freeze([0.92, 1, 1.1]);

const coolDown = (tint) => {
  const middle = (tint[0] + tint[1] + tint[2]) / tint.length;
  return tint.map((channel, index) => {
    const cooled = channel * WARMTH_KEPT + middle * COOL[index] * (1 - WARMTH_KEPT);
    return Math.min(FULL, cooled);
  });
};

const readSkyAbove = (state) => ({
  cover: airIn(RegionId.OPEN_SEA, state).cover,
  season: seasonOf(state),
});

const readShine = (clock, cover, depth) => {
  const { sun, moon } = describeSky(clock);
  const body = sun ?? moon;
  const share = sun === null ? MOON_SHARE : 1;
  const height = Math.min(1, body.height * 1.6);
  return share * height * (1 - cover * CLOUD_LOSS) * Math.exp(-depth * SUN_FADES);
};

const HAZE = Object.freeze([34, 128, 196]);
const HAZE_BY_DEPTH = Object.freeze({ least: 0.18, perMeter: 0.011, most: 0.4 });

export const readHaze = ({ clock }, depth) => {
  const above = coolDown(resolveDaylight(clock).tint);
  const { least, perMeter, most } = HAZE_BY_DEPTH;
  return {
    color: HAZE.map((channel, index) => Math.round((channel * above[index]) / FULL)),
    alpha: Math.min(most, least + depth * perMeter),
  };
};

export const readUnderwater = (state, depth) => {
  const { clock } = state;
  const { cover, season } = readSkyAbove(state);
  const above = coolDown(shadeTint(resolveDaylight(clock).tint, { cover, season }));
  const sky = readSkyLight(clock, { cover, season });
  const { sun, night } = describeSky(clock);
  const shine = readShine(clock, cover, depth);
  return {
    tint: keepLight(depth).map((kept, index) => (kept * above[index]) / FULL),
    sky: { ...sky, strength: sky.strength * Math.exp(-depth * SHADOWS_FADE) },
    color: sun === null ? MOONLIGHT : SUNLIGHT,
    caustics: shine * CAUSTICS,
    beams: shine * BEAMS,
    isDim: night > LANTERN_FROM,
  };
};
