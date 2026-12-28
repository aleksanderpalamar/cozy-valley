import { RegionId } from '../regionIds.js';

const DESCENT = Object.freeze([
  RegionId.CAVE,
  RegionId.CAVE_GALLERIES,
  RegionId.CAVE_CRYSTALS,
  RegionId.CAVE_DEPTHS,
  RegionId.CAVE_ANCIENT,
]);

export const CAVE_LEVELS = Object.freeze(
  DESCENT.map((regionId, index) => Object.freeze({ regionId, number: index + 1 })),
);

export const DEEP_LEVEL_IDS = Object.freeze(DESCENT.slice(1));

export const levelOf = (regionId) =>
  CAVE_LEVELS.find((level) => level.regionId === regionId) ?? null;

export const inDeepLevels = (value) =>
  Object.fromEntries(DEEP_LEVEL_IDS.map((regionId) => [regionId, value]));
