const point = (at, value) => Object.freeze({ at, value });

export const BAG_CAPACITIES = Object.freeze([60_000]);
export const HOME_CHEST = Object.freeze({ slots: 20, capacity: 200_000 });
export const HEAVY_LOAD = 0.5;
export const FULL_LOAD = 0.9;

export const LOAD_STRAIN = Object.freeze([point(HEAVY_LOAD, 1), point(1, 1.5), point(2, 2)]);
export const LOAD_PACE = Object.freeze([
  point(HEAVY_LOAD, 1),
  point(0.75, 0.85),
  point(1, 0.65),
  point(2, 0.5),
]);
export const WALK_DRAIN_PER_HOUR = Object.freeze([point(HEAVY_LOAD, 0), point(1, 8), point(2, 14)]);
