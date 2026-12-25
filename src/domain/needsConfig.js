export const Need = Object.freeze({ SATIETY: 'satiety', HYDRATION: 'hydration' });

export const MAX_NEED = 100;

const rate = (perHour, perEffort) => Object.freeze({ perHour, perEffort });

export const NEED_RATES = Object.freeze({
  [Need.SATIETY]: rate(2.5, 0.12),
  [Need.HYDRATION]: rate(3.5, 0.2),
});

export const NEED_LEVELS = Object.freeze({ comfort: 60, low: 25 });

export const REST_NEEDS = Object.freeze({ pace: 0.5, floor: 30 });

export const CARE_BONUS = Object.freeze({
  [Need.SATIETY]: 0.15,
  [Need.HYDRATION]: 0.15,
});

export const MIN_USEFUL_SHARE = 0.25;
