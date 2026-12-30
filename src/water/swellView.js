import { TextureKey } from '../assets.js';
import { airIn } from '../domain/climate/atmosphere.js';
import { isSubmerged } from '../domain/sea/seaPlaces.js';
import { TILE_SIZE, Terrain } from '../domain/terrain.js';
import { Depth } from '../scenes/depth.js';
import { listWaves, waveShare } from './swell.js';
import { waveFrameName } from './waveShapes.js';

const STRENGTH = 0.8;
const REACH = Object.freeze({ across: 20, down: 10 });
const NO_SWELL = Object.freeze({ update: () => {} });

const createSeaFinder = ({ terrain }) => {
  const isSea = (x, y) => terrain[Math.floor(y / TILE_SIZE)]?.[Math.floor(x / TILE_SIZE)] === Terrain.SEA;
  return ({ x, y }) =>
    [-REACH.across, 0, REACH.across].every((across) => isSea(x + across, y - REACH.down) && isSea(x + across, y + REACH.down));
};

export const createSwell = (scene, { regionId, map, store, visualEffects }) => {
  if (isSubmerged(regionId) || !map.terrain.some((row) => row.includes(Terrain.SEA))) return NO_SWELL;
  const isOpen = createSeaFinder(map);
  const crests = [];
  let time = 0;

  const crestAt = (index) => {
    crests[index] ??= scene.add
      .image(0, 0, TextureKey.WAVES, waveFrameName(false, 0))
      .setDepth(Depth.WATER_EFFECTS)
      .setAlpha(STRENGTH);
    return crests[index];
  };

  return {
    update(seconds) {
      time += visualEffects.isReduced ? 0 : seconds;
      const waves = listWaves(scene.cameras.main.worldView, time, waveShare(airIn(regionId, store.state))).filter(isOpen);
      waves.forEach(({ x, y, step, isBig }, index) =>
        crestAt(index).setFrame(waveFrameName(isBig, step)).setPosition(x, y).setVisible(true),
      );
      crests.slice(waves.length).forEach((crest) => crest.setVisible(false));
    },
  };
};
