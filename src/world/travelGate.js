import { findExit, resolveDestination } from '../domain/regions.js';

export const createTravelGate = ({ regionId, map, onLeave }) => {
  let destination = null;

  const leaveTo = (nextDestination) => {
    if (destination || !nextDestination) return;
    destination = nextDestination;
    onLeave(destination);
  };

  return {
    isLeaving: () => destination !== null,
    leaveTo,
    check(tile) {
      const exitId = findExit(map, tile);
      if (exitId !== null) leaveTo(resolveDestination(regionId, exitId));
    },
  };
};
