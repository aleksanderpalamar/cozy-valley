import { restoreNeeds } from './needs.js';
import { MIN_USEFUL_SHARE, Need } from './needsConfig.js';
import { restoreStamina } from './stamina.js';

const measureGain = (before, after) => Math.round(after) - Math.round(before);

export const nourish = (state, nourishment) => {
  const needs = restoreNeeds(state.needs, nourishment);
  const stamina = restoreStamina(state.stamina, nourishment.stamina ?? 0);
  return {
    state: { ...state, needs, stamina },
    gains: {
      satiety: measureGain(state.needs[Need.SATIETY], needs[Need.SATIETY]),
      hydration: measureGain(state.needs[Need.HYDRATION], needs[Need.HYDRATION]),
      stamina: measureGain(state.stamina, stamina),
    },
  };
};

export const isWorthwhile = (gains, nourishment) =>
  Object.entries(nourishment).some(
    ([kind, amount]) => amount > 0 && gains[kind] >= amount * MIN_USEFUL_SHARE,
  );
