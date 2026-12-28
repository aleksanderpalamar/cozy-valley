import { SEASON_ATTIRE } from '../assets.js';
import { shadeTint } from '../domain/climate/skyTint.js';
import { CROPS } from '../domain/crops.js';
import { findIndoorLights, findOutdoorLights } from '../domain/nightLights.js';
import { MOISTURE_MS, plotKey } from '../domain/plots.js';
import { Prop } from '../domain/props.js';
import { REGIONS } from '../domain/regions.js';
import { createHome } from '../domain/home/heirlooms.js';
import { livingMapOf } from '../domain/home/homeMap.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { resolveDaylight } from '../domain/time/daylight.js';
import { createPlotsView } from '../farming/plotsView.js';
import { createAmbience } from '../scenes/ambience.js';
import { createDaylightView } from '../scenes/daylightView.js';
import { createPropSprites } from '../scenes/propSprites.js';
import { createRegionGround } from '../scenes/regionGround.js';
import { createSkyParticles } from '../scenes/weather/skyParticles.js';

const CANDLELIGHT = Object.freeze([232, 200, 178]);
const STAGE_STEPS = Object.freeze([3, 2, 3, 3, 2]);

const without = (map, types) => ({
  ...map,
  props: map.props.filter(({ type }) => !types.includes(type)),
});

const growRow = ({ cropId, row, columns: [first, last] }) =>
  Array.from({ length: last - first + 1 }, (_, index) => {
    const growthMs = CROPS[cropId].stageMs * STAGE_STEPS[index % STAGE_STEPS.length];
    return [plotKey({ column: first + index, row }), { moistureMs: MOISTURE_MS, crop: { cropId, growthMs } }];
  });

const dim = (tint, brightness) => tint.map((channel) => Math.round(channel * brightness));

const resolveLight = ({ minutes, season, isHearthCold, brightness }, map, isIndoors) => {
  if (isIndoors) {
    return { tint: CANDLELIGHT, lights: findIndoorLights(map).map((light) => ({ ...light, strength: 1 })) };
  }
  const daylight = resolveDaylight({ minutes });
  const tint = dim(shadeTint(daylight.tint, { cover: 0, season }), brightness);
  if (isHearthCold) return { tint, lights: [] };
  const lights = findOutdoorLights(map).map(({ source, ...light }) => ({
    ...light,
    strength: daylight[source],
  }));
  return { tint, lights };
};

export const createScenery = (scene, shot, { isReduced }) => {
  const { regionId, season, crops, absentProps, isHearthCold } = shot;
  const region = REGIONS[regionId];
  const map = without(livingMapOf({ home: createHome() }, regionId), absentProps);
  const attire = SEASON_ATTIRE[season];
  const world = { width: map.columns * TILE_SIZE, height: map.rows * TILE_SIZE };
  const isIndoors = Boolean(region.interior);

  createRegionGround(scene, map, region, attire);
  createPropSprites(scene, map, attire);
  createAmbience(scene, isHearthCold ? without(map, [Prop.HOUSE]) : map);
  if (crops.length > 0) {
    createPlotsView(scene, { map, attire }).render(new Map(crops.flatMap(growRow)), season);
  }
  const { tint, lights } = resolveLight(shot, map, isIndoors);
  createDaylightView(scene, world).render(tint, lights);
  if (!isIndoors && !isReduced) createSkyParticles(scene).drift.show(season, 1);
  return world;
};
