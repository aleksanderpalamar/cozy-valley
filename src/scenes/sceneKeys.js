import { RegionId } from '../domain/regions.js';

export const SceneKey = Object.freeze({
  BOOT: 'boot',
  TITLE: 'title',
  PROLOGUE: 'prologue',
  TRAVEL: 'travel',
  REST: 'rest',
  ...RegionId,
});
