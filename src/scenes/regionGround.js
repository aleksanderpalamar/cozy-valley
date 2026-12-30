import { EVERYDAY_ATTIRE } from '../assets.js';
import { createInteriorLayer } from './interiorLayer.js';
import { createReefWalls } from '../sea/reefWalls.js';
import { createTerrainLayers } from './terrainLayers.js';

const VOID_COLOR = '#2b2233';
const ABYSS_COLOR = '#17375c';

export const createRegionGround = (scene, map, { interior, ground, depth }, attire = EVERYDAY_ATTIRE) => {
  if (!interior) {
    createTerrainLayers(scene, map, ground, attire.terrain);
    if (depth !== null) {
      scene.cameras.main.setBackgroundColor(ABYSS_COLOR);
      createReefWalls(scene, map);
    }
    return;
  }
  scene.cameras.main.setBackgroundColor(VOID_COLOR);
  createInteriorLayer(scene, map, interior.theme);
};
