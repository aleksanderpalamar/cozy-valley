import { needsCooking } from '../domain/cooking/rawFoods.js';

const CONFIRM_WINDOW_MS = 6_000;
const NOBODY = Object.freeze({ itemId: null, at: 0 });

export const createRawCaution = ({ now = Date.now } = {}) => {
  let warned = NOBODY;

  return {
    stops(itemId) {
      if (!needsCooking(itemId)) return false;
      const isConfirmed = warned.itemId === itemId && now() - warned.at <= CONFIRM_WINDOW_MS;
      warned = isConfirmed ? NOBODY : { itemId, at: now() };
      return !isConfirmed;
    },
  };
};
