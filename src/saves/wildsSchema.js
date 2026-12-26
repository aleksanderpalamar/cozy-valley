import { DAY_MINUTES } from '../domain/time/timeConfig.js';
import { timeBetween } from '../domain/time/clock.js';
import { isCount, isDuration, isRecord } from './schemaChecks.js';

const TILE_KEY = /^(0|[1-9]\d{0,2}),(0|[1-9]\d{0,2})$/;

const isTendedRecord = ([key, record]) =>
  TILE_KEY.test(key) &&
  isRecord(record) &&
  isCount(record.day) &&
  record.day >= 1 &&
  isDuration(record.minutes) &&
  record.minutes < DAY_MINUTES &&
  isDuration(record.growthMs);

export const areWilds = (wilds) =>
  isRecord(wilds) &&
  isDuration(wilds.growthMs) &&
  isRecord(wilds.tended) &&
  Object.entries(wilds.tended).every(isTendedRecord);

export const areWildsCoherent = ({ wilds, clock }) =>
  Object.values(wilds.tended).every(
    (record) => record.growthMs <= wilds.growthMs && timeBetween(record, clock) >= 0,
  );
