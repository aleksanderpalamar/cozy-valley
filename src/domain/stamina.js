import { FailureReason, failure } from './failureReason.js';
import { loadRatioOf, loadStrainOf } from './load.js';
import { WALK_DRAIN_PER_HOUR } from './loadConfig.js';
import { readRamp } from './ramp.js';
import {
  DRAIN_PER_HOUR,
  EFFORTS,
  HIGH_STAMINA,
  LOW_STAMINA,
  MAX_STAMINA,
  RECOVERY_PER_HOUR,
} from './staminaConfig.js';
import { GAME_HOUR } from './time/timeConfig.js';

export const StaminaLevel = Object.freeze({ HIGH: 'high', MEDIUM: 'medium', LOW: 'low' });

const limit = (stamina) => Math.min(MAX_STAMINA, Math.max(0, stamina));

export const restoreStamina = (stamina, amount) => limit(stamina + amount);

export const drainStamina = (stamina, gameTime) =>
  limit(stamina - (DRAIN_PER_HOUR * gameTime) / GAME_HOUR);

export const recoverStamina = (stamina, gameTime) =>
  limit(stamina + (RECOVERY_PER_HOUR * gameTime) / GAME_HOUR);

export const staminaLevelOf = (stamina) => {
  if (stamina >= HIGH_STAMINA) return StaminaLevel.HIGH;
  return stamina >= LOW_STAMINA ? StaminaLevel.MEDIUM : StaminaLevel.LOW;
};

export const exert = (state, effort) => {
  const { cost, needs } = EFFORTS[effort];
  if (state.stamina < needs) return failure(FailureReason.TOO_TIRED);
  const stamina = limit(state.stamina - cost * loadStrainOf(state));
  return { ok: true, state: { ...state, stamina } };
};

export const withEffort = (state, result, effort) => {
  if (!result.ok || effort === null) return result;
  const exertion = exert(state, effort);
  if (!exertion.ok) return exertion;
  return { ...result, state: { ...result.state, stamina: exertion.state.stamina } };
};

export const strainWalk = (state, gameTime) => {
  const drainPerHour = readRamp(WALK_DRAIN_PER_HOUR, loadRatioOf(state));
  if (drainPerHour === 0) return state;
  return { ...state, stamina: limit(state.stamina - (drainPerHour * gameTime) / GAME_HOUR) };
};
