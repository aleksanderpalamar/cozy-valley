import { Direction } from './direction.js';
import { atTime } from './time/timeConfig.js';

export const Doing = Object.freeze({
  WORK: 'work',
  MEAL: 'meal',
  LEISURE: 'leisure',
  HOME: 'home',
});

export const placesIn = (regionId) => (column, row, seconds, facing) =>
  Object.freeze({ regionId, column, row, pauseMs: seconds * 1000, facing });

export const block = (hours, doing, ...stops) =>
  Object.freeze({ startsAt: atTime(hours), doing, stops: Object.freeze(stops), route: null });

export const errand = (hours, doing, route) =>
  Object.freeze({ startsAt: atTime(hours), doing, stops: Object.freeze([]), route });

export const home = (hours, place, column, row) =>
  block(hours, Doing.HOME, place(column, row, 60, Direction.DOWN));
