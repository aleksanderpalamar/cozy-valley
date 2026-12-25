import { recoverStamina } from './stamina.js';
import { advanceClock, timeBetween } from './time/clock.js';
import { findNextMorning, passTime } from './time/passTime.js';
import { GAME_MINUTE } from './time/timeConfig.js';

const UNTIL_MORNING = null;

export const REST_CHOICES = Object.freeze([5, 10, 30, 60, UNTIL_MORNING]);

const resolveWaking = (clock, minutes) =>
  minutes === UNTIL_MORNING ? findNextMorning(clock) : advanceClock(clock, minutes * GAME_MINUTE);

export const listRests = (clock) =>
  REST_CHOICES.map((minutes) => ({ minutes, wakesAt: resolveWaking(clock, minutes) }));

export const forecastRest = ({ clock, stamina }, wakesAt) => {
  const rested = recoverStamina(stamina, timeBetween(clock, wakesAt));
  return { stamina: Math.round(rested), gained: Math.round(rested) - Math.round(stamina) };
};

export const restUntil = (state, wakesAt) => {
  const gameTime = timeBetween(state.clock, wakesAt);
  if (gameTime <= 0) return state;
  return {
    ...passTime(state, gameTime),
    clock: wakesAt,
    stamina: recoverStamina(state.stamina, gameTime),
    routines: {},
  };
};
