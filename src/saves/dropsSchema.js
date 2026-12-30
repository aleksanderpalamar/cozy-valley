import { RegionId } from '../domain/regionIds.js';
import { isDuration, isKnown, isRecord, isSlotList } from './schemaChecks.js';

const DROP_ID = /^d[1-9]\d*$/;

const isDrop = (drop) =>
  isRecord(drop) &&
  typeof drop.dropId === 'string' &&
  DROP_ID.test(drop.dropId) &&
  isKnown(RegionId, drop.regionId) &&
  (drop.buildingId === null || typeof drop.buildingId === 'string') &&
  isDuration(drop.x) &&
  isDuration(drop.y) &&
  isDuration(drop.remainingMs) &&
  drop.slot !== null &&
  isSlotList([drop.slot], 1);

export const areDrops = (drops) =>
  Array.isArray(drops) &&
  drops.every(isDrop) &&
  new Set(drops.map(({ dropId }) => dropId)).size === drops.length;
