import { airIn, readAir } from '../climate/atmosphere.js';
import { cozinessOf } from '../climate/coziness.js';
import { shadeTint } from '../climate/skyTint.js';
import { ItemId } from '../items.js';
import { findIndoorLights, findOutdoorLights } from '../nightLights.js';
import { hasGear } from '../sea/gear.js';
import { findShiningLights } from '../shiningLights.js';
import { seasonOf } from '../time/calendar.js';
import { resolveDaylight } from '../time/daylight.js';
import { describeSky } from '../time/sky.js';
import { NO_SKY_LIGHT, readSkyLight } from './skyLight.js';
import { readUnderwater } from './underwaterLight.js';

export const Shelter = Object.freeze({ OPEN: 'open', ROOM: 'room', CAVE: 'cave', UNDERWATER: 'underwater' });

const FULL = 255;
const ROOM_DAY = Object.freeze([0.95, 0.94, 0.93]);
const ROOM_NIGHT = Object.freeze([0.84, 0.78, 0.82]);
const LAMP_STRENGTH = 0.62;
const HEARTH_STRENGTH = 0.6;
const HEARTH_REST = 0.18;
const CRYSTAL_STRENGTH = 0.8;
const CAVE_LIFT = 1.45;
const SUNBEAM = Object.freeze({ color: Object.freeze([1, 0.9, 0.66]), strength: 0.36 });
const MOONBEAM = Object.freeze({ color: Object.freeze([0.55, 0.68, 1]), strength: 0.24 });

const mix = (from, to, amount) => from.map((value, index) => value + (to[index] - value) * amount);

const withStrength = (lights, strengthOf) => lights.map((light) => ({ ...light, strength: strengthOf(light) }));

const readOpenAir = ({ regionId, map, land, state }) => {
  const daylight = resolveDaylight(state.clock);
  const { cover } = airIn(regionId, state);
  const season = seasonOf(state);
  return {
    tint: shadeTint(daylight.tint, { cover, season }).map((channel) => channel / FULL),
    sky: readSkyLight(state.clock, { cover, season }),
    beam: null,
    lights: [
      ...withStrength(findOutdoorLights(land), ({ source }) => daylight[source] * LAMP_STRENGTH),
      ...withStrength(findShiningLights(regionId, map, state), () => daylight.lamps * LAMP_STRENGTH),
    ],
  };
};

const beamOf = (sky, { sun }) => {
  if (sky.strength <= 0) return null;
  const { color, strength } = sun === null ? MOONBEAM : SUNBEAM;
  return { color, lean: sky.lean.x, strength: strength * Math.min(1, sky.strength / 0.3) };
};

const readRoom = ({ regionId, map, land, state }) => {
  const { clock, climate } = state;
  const air = readAir(climate, clock);
  const season = seasonOf(state);
  const day = describeSky(clock);
  const warmth = Math.max(resolveDaylight(clock).lamps, cozinessOf(air, season), HEARTH_REST);
  const overcast = 1 - air.cover * 0.08;
  return {
    tint: mix(ROOM_DAY, ROOM_NIGHT, day.night).map((channel) => channel * overcast),
    sky: NO_SKY_LIGHT,
    beam: beamOf(readSkyLight(clock, { cover: air.cover, season }), day),
    lights: [
      ...withStrength(findIndoorLights(land), () => warmth * HEARTH_STRENGTH),
      ...withStrength(findShiningLights(regionId, map, state), () => CRYSTAL_STRENGTH),
    ],
  };
};

const readCave = ({ regionId, map, state, shade }) => ({
  tint: shade.map((channel) => Math.min(1, channel * CAVE_LIFT)),
  sky: NO_SKY_LIGHT,
  beam: null,
  lights: withStrength(findShiningLights(regionId, map, state), () => CRYSTAL_STRENGTH),
});

const readSeabed = ({ regionId, map, state, depth }) => {
  const { tint, sky, color, caustics, beams, isDim } = readUnderwater(state, depth);
  return {
    tint,
    sky,
    beam: beams > 0 ? { color, lean: sky.lean.x, strength: beams } : null,
    caustics: { color, strength: caustics },
    isLanternLit: isDim && hasGear(state, ItemId.SEA_LANTERN),
    lights: withStrength(findShiningLights(regionId, map, state), () => CRYSTAL_STRENGTH),
  };
};

export const readMood = (place) => {
  switch (place.shelter) {
    case Shelter.CAVE:
      return readCave(place);
    case Shelter.UNDERWATER:
      return readSeabed(place);
    case Shelter.ROOM:
      return readRoom(place);
    default:
      return readOpenAir(place);
  }
};
