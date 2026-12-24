import { createInteriorLayer } from './interiorLayer.js';
import { createTerrainLayers } from './terrainLayers.js';

const VOID_COLOR = '#2b2233';

export const createRegionGround = (scene, map, { interior }) => {
  if (!interior) {
    createTerrainLayers(scene, map);
    return;
  }
  scene.cameras.main.setBackgroundColor(VOID_COLOR);
  createInteriorLayer(scene, map, interior.theme);
};
