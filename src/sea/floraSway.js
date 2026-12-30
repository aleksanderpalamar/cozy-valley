import { isAtSea } from '../domain/sea/seaPlaces.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { isSwaying, swayName } from './art/swaying.js';

const RHYTHM = Object.freeze([-1, 0, 1, 0]);
const STEP_SECONDS = 0.55;
const WAVE_COLUMNS = 5;
const MARGIN = 60;
const NO_SWAY = Object.freeze({ update: () => {} });

export const createFloraSway = (scene, { regionId, map, props, visualEffects }) => {
  if (!isAtSea(regionId)) return NO_SWAY;
  const plants = map.props
    .filter(({ type }) => isSwaying(type))
    .map((prop) => ({ ...prop, sprite: props.find(prop) }))
    .filter(({ sprite }) => sprite !== null)
    .map(({ column, row, sprite }) => ({ column, row, sprite, name: sprite.frame.name }));
  let time = 0;
  let beat = null;

  const isInView = ({ column, row }) => {
    const { x, y, right, bottom } = scene.cameras.main.worldView;
    const [left, top] = [column * TILE_SIZE, row * TILE_SIZE];
    return left > x - MARGIN && left < right + MARGIN && top > y - MARGIN && top < bottom + MARGIN * 2;
  };

  return {
    update(seconds) {
      if (visualEffects.isReduced) return;
      time += seconds;
      const next = Math.floor(time / STEP_SECONDS);
      if (next === beat) return;
      beat = next;
      plants.filter(isInView).forEach(({ column, row, sprite, name }) => {
        const wave = beat + Math.floor((column + row) / WAVE_COLUMNS);
        sprite.setFrame(swayName(name, RHYTHM[wave % RHYTHM.length]));
      });
    },
  };
};
