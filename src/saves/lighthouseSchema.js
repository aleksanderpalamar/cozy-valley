import { RepairId } from '../domain/lighthouse/repairIds.js';
import { isLit, isRestored } from '../domain/lighthouse/repairs.js';
import { isKnown, isRecord } from './schemaChecks.js';

export const isLighthouse = (lighthouse) =>
  isRecord(lighthouse) &&
  Array.isArray(lighthouse.repaired) &&
  lighthouse.repaired.every((repairId) => isKnown(RepairId, repairId)) &&
  new Set(lighthouse.repaired).size === lighthouse.repaired.length;

export const isLighthouseCoherent = (data) => !isLit(data) || isRestored(data);
