import { createOcclusionMap } from '../domain/illumination/ambientOcclusion.js';
import { chooseLights, settleLight } from '../domain/illumination/lightPlan.js';
import { createLightTracer } from '../domain/illumination/lightTracer.js';
import { Shelter, readMood } from '../domain/illumination/moods.js';
import { readRelief } from '../domain/illumination/relief.js';
import { findSunwells } from '../domain/illumination/sunwells.js';
import { findWindows, traceBeam } from '../domain/illumination/windowBeams.js';

const COLOR_LIMIT = 255;
const PLAYER_LIGHT = Object.freeze({ radius: 92, color: 0xffe6c4, strength: 0.6, lift: 16 });
const WALLS_FIRST = (first, second) => first.base - second.base;

const toChannels = (color) => [16, 8, 0].map((shift) => ((color >> shift) & COLOR_LIMIT) / COLOR_LIMIT);

const carriedLight = ({ x, y }) => ({
  ...PLAYER_LIGHT,
  color: toChannels(PLAYER_LIGHT.color),
  x: Math.round(x),
  y: Math.round(y),
  headY: Math.round(y) - PLAYER_LIGHT.lift,
  isCarried: true,
  isAerial: false,
});

export const createLightModel = ({ world, limits, place, player, listPeople }) => {
  const tracer = createLightTracer(limits);
  const occlusion = createOcclusionMap(world, limits.occlusionDirections);
  let walls = [];
  let windows = [];
  let mood = null;
  let lights = [];
  let beams = [];

  const traceBeams = () => {
    if (mood.beam === null) return [];
    const { color, lean, strength } = mood.beam;
    return windows.map((pane) => ({ color, strength, rays: traceBeam(pane, lean, tracer.boxes, limits.beamRays) }));
  };

  return {
    occlusion,
    get walls() {
      return walls;
    },
    get mood() {
      return mood;
    },
    get beams() {
      return beams;
    },
    get tracedLights() {
      return tracer.size;
    },
    reshape(land) {
      const relief = readRelief(land);
      const isFirst = tracer.boxes.length === 0;
      walls = [...relief.walls].sort(WALLS_FIRST);
      windows = place.shelter === Shelter.UNDERWATER ? findSunwells(land) : findWindows(land);
      const changed = tracer.setBoxes(relief.boxes);
      if (isFirst) occlusion.rebuild(relief.boxes);
      else occlusion.refresh(relief.boxes, changed);
      return isFirst || changed.length > 0;
    },
    refreshMood(state, land) {
      mood = readMood({ ...place, state, land });
      lights = mood.lights.map((light) => ({
        ...settleLight(light, tracer.index, limits.reach),
        color: toChannels(light.color),
      }));
      const current = new Set(lights.map(({ x, y }) => `${x},${y}`));
      tracer.forget(({ x, y, isCarried }) => !isCarried && !current.has(`${x},${y}`));
      beams = traceBeams();
    },
    lightsIn(view) {
      const carried = place.isDark || mood.isLanternLit ? [carriedLight(player.position)] : [];
      const people = listPeople();
      const isLeftBehind = ({ isCarried, x, y }) => isCarried && (x !== carried[0]?.x || y !== carried[0]?.y);
      tracer.forget(isLeftBehind);
      return chooseLights([...carried, ...lights], view, limits.lights).map((light) => ({
        ...light,
        sight: tracer.sightOf(light, light.isAerial ? [] : people),
      }));
    },
  };
};
