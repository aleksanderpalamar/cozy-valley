import { Need } from '../needsConfig.js';
import { needsCooking } from './rawFoods.js';

export const RAW_RISK = 0.5;

export const UPSET_COST = Object.freeze({ stamina: 20, hydration: 15, floor: 10 });

const lose = (value, cost) => Math.min(value, Math.max(UPSET_COST.floor, value - cost));

export const isUpsetBy = (itemId, luck) => needsCooking(itemId) && luck < RAW_RISK;

export const feelUpset = (state) => ({
  ...state,
  stamina: lose(state.stamina, UPSET_COST.stamina),
  needs: {
    ...state.needs,
    [Need.HYDRATION]: lose(state.needs[Need.HYDRATION], UPSET_COST.hydration),
  },
});
