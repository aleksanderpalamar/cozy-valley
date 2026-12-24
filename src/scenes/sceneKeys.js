import { RegionId } from '../domain/regions.js';

export const SceneKey = Object.freeze({
  BOOT: 'boot',
  TRAVEL: 'travel',
  ...RegionId,
});
