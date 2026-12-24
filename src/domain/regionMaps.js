import { createRegionMap } from './regions.js';

const maps = new Map();

export const regionMapOf = (regionId) => {
  if (!maps.has(regionId)) maps.set(regionId, createRegionMap(regionId).map ?? null);
  return maps.get(regionId);
};
