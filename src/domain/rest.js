import { recoveryRateOf, restNeeds } from './needs.js';
import { recoverStamina } from './stamina.js';
import { advanceClock, timeBetween } from './time/clock.js';
import { arriveAt, findNextMorning, passTime } from './time/passTime.js';
import { GAME_MINUTE } from './time/timeConfig.js';

const UNTIL_MORNING = null;

export const REST_CHOICES = Object.freeze([5, 10, 30, 60, UNTIL_MORNING]);

const resolveWaking = (clock, minutes) =>
  minutes === UNTIL_MORNING ? findNextMorning(clock) : advanceClock(clock, minutes * GAME_MINUTE);

export const listRests = (clock) =>
  REST_CHOICES.map((minutes) => ({ minutes, wakesAt: resolveWaking(clock, minutes) }));

const recover = ({ stamina, needs }, gameTime) =>
  recoverStamina(stamina, gameTime, recoveryRateOf(needs));

export const forecastRest = (state, wakesAt) => {
  const { clock, stamina } = state;
  const rested = recover(state, timeBetween(clock, wakesAt));
  return { stamina: Math.round(rested), gained: Math.round(rested) - Math.round(stamina) };
};

export const restUntil = (state, wakesAt) => {
  const gameTime = timeBetween(state.clock, wakesAt);
  if (gameTime <= 0) return state;
  return {
    ...arriveAt(passTime(state, gameTime), wakesAt),
    stamina: recover(state, gameTime),
    needs: restNeeds(state.needs, gameTime),
    routines: {},
  };
};
