import { EVERYDAY_ATTIRE } from '../assets.js';
import { createInteriorLayer } from './interiorLayer.js';
import { createTerrainLayers } from './terrainLayers.js';

const VOID_COLOR = '#2b2233';

export const createRegionGround = (scene, map, { interior, ground }, attire = EVERYDAY_ATTIRE) => {
  if (!interior) {
    createTerrainLayers(scene, map, ground, attire.terrain);
    return;
  }
  scene.cameras.main.setBackgroundColor(VOID_COLOR);
  createInteriorLayer(scene, map, interior.theme);
};
