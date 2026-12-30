import { FailureReason, failure } from '../failureReason.js';
import { ItemId } from '../items.js';
import { checkPractice } from '../library/learning.js';
import { Practice } from '../library/libraryIds.js';
import { RegionId } from '../regionIds.js';
import { hasGear } from './gear.js';

const { DIVING_MASK, DIVING_SUIT, AIR_TANK, SEA_LANTERN } = ItemId;

const FREE = Object.freeze([]);
const FAR_FROM_AIR = Object.freeze([DIVING_MASK, DIVING_SUIT, AIR_TANK]);

export const DEPTH_NEEDS = Object.freeze({
  [RegionId.SEA_SHALLOWS]: FREE,
  [RegionId.SEA_REEF]: Object.freeze([DIVING_MASK]),
  [RegionId.SEA_WRECK]: FAR_FROM_AIR,
  [RegionId.SEA_BLUE]: FAR_FROM_AIR,
  [RegionId.SEA_DEEP]: Object.freeze([...FAR_FROM_AIR, SEA_LANTERN]),
});

const READY = Object.freeze({ ok: true });

export const checkDescent = (state, regionId) =>
  regionId in DEPTH_NEEDS ? checkDepth(state, regionId) : READY;

export const checkDepth = (state, regionId) => {
  const lesson = checkPractice(state, Practice.DIVING);
  if (!lesson.ok) return lesson;
  const needs = DEPTH_NEEDS[regionId];
  const missing = needs.filter((itemId) => !hasGear(state, itemId));
  if (missing.length > 0) return { ...failure(FailureReason.NEEDS_DIVING_GEAR), missing };
  if (!needs.includes(AIR_TANK)) return READY;
  const tank = checkPractice(state, Practice.AIR_TANK);
  if (!tank.ok) return tank;
  return state.sea.tank > 0 ? READY : failure(FailureReason.TANK_EMPTY);
};
