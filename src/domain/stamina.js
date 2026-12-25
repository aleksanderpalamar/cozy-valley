import { tollOf } from './climate/weatherToll.js';
import { FailureReason, failure } from './failureReason.js';
import { loadRatioOf, loadStrainOf } from './load.js';
import { WALK_DRAIN_PER_HOUR } from './loadConfig.js';
import { spendNeeds } from './needs.js';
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

export const recoverStamina = (stamina, gameTime, rate = 1) =>
  limit(stamina + (RECOVERY_PER_HOUR * rate * gameTime) / GAME_HOUR);

export const staminaLevelOf = (stamina) => {
  if (stamina >= HIGH_STAMINA) return StaminaLevel.HIGH;
  return stamina >= LOW_STAMINA ? StaminaLevel.MEDIUM : StaminaLevel.LOW;
};

const spend = (state, effort) => ({
  ...state,
  stamina: limit(state.stamina - effort),
  needs: spendNeeds(state.needs, effort),
});

export const exert = (state, effort) => {
  const { cost, needs } = EFFORTS[effort];
  if (state.stamina < needs) return failure(FailureReason.TOO_TIRED);
  return { ok: true, state: spend(state, cost * loadStrainOf(state) * tollOf(state).effort) };
};

export const withEffort = (state, result, effort) => {
  if (!result.ok || effort === null) return result;
  const exertion = exert(state, effort);
  if (!exertion.ok) return exertion;
  const { stamina, needs } = exertion.state;
  return { ...result, state: { ...result.state, stamina, needs } };
};

export const strainWalk = (state, gameTime) => {
  const drainPerHour = readRamp(WALK_DRAIN_PER_HOUR, loadRatioOf(state));
  if (drainPerHour === 0) return state;
  return spend(state, (drainPerHour * gameTime) / GAME_HOUR);
};
