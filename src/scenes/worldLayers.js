import { TextureKey } from '../assets.js';
import { SOLID_TILES, TILE_SIZE } from '../domain/tiles.js';

const OVERHEAD_DEPTH = 10;

const createLayer = (scene, data) => {
  const tilemap = scene.make.tilemap({ data, tileWidth: TILE_SIZE, tileHeight: TILE_SIZE });
  const tileset = tilemap.addTilesetImage(TextureKey.TILES);
  return tilemap.createLayer(0, tileset, 0, 0);
};

export const createWorldLayers = (scene, map) => {
  const ground = createLayer(scene, map.ground);
  const overhead = createLayer(scene, map.overhead);

  ground.setCollision([...SOLID_TILES]);
  overhead.setDepth(OVERHEAD_DEPTH);
  return { ground, overhead };
};
