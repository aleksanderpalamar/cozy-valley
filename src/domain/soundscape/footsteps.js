const STRIDE_TILES = 1.25;
const FIRST_STEP_TILES = 0.2;
const LEAP_TILES = 1;

const strideBetween = (from, to) => {
  if (from === null || from.regionId !== to.regionId) return 0;
  const tiles = Math.hypot(to.column - from.column, to.row - from.row);
  return tiles > LEAP_TILES ? 0 : tiles;
};

export const createStride = (strideTiles = STRIDE_TILES) => {
  let place = null;
  let remaining = FIRST_STEP_TILES;

  const turnFirst = ({ facing }) =>
    facing !== place.facing && remaining < strideTiles - FIRST_STEP_TILES;

  return {
    follow(next) {
      if (next === place) return false;
      const walked = next === null ? 0 : strideBetween(place, next);
      if (walked === 0) {
        place = next;
        remaining = FIRST_STEP_TILES;
        return false;
      }
      if (turnFirst(next)) remaining = Math.min(remaining, FIRST_STEP_TILES);
      place = next;
      remaining -= walked;
      if (remaining > 0) return false;
      remaining += strideTiles;
      return true;
    },
  };
};
