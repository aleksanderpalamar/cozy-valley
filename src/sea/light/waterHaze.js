import Phaser from 'phaser';
import { readHaze } from '../../domain/illumination/underwaterLight.js';
import { REGIONS } from '../../domain/regions.js';
import { TILE_SIZE } from '../../domain/terrain.js';
import { Depth } from '../../scenes/depth.js';

const NO_HAZE = Object.freeze({ update: () => {} });

export const createWaterHaze = (scene, { regionId, map, store }) => {
  const { depth } = REGIONS[regionId];
  if (depth === null) return NO_HAZE;
  const water = scene.add
    .rectangle(0, 0, map.columns * TILE_SIZE, map.rows * TILE_SIZE)
    .setOrigin(0)
    .setDepth(Depth.GROUND_DECORATION + 0.4);
  let shownMinute = null;

  return {
    update() {
      const { minutes } = store.state.clock;
      if (minutes === shownMinute) return;
      shownMinute = minutes;
      const { color, alpha } = readHaze(store.state, depth);
      water.setFillStyle(Phaser.Display.Color.GetColor(...color), alpha);
    },
  };
};
