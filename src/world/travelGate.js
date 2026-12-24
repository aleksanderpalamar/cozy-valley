import { findExit, resolveDestination } from '../domain/regions.js';

export const createTravelGate = ({ regionId, map, onLeave }) => {
  let destination = null;

  return {
    isLeaving: () => destination !== null,
    check(tile) {
      if (destination) return;
      const exitId = findExit(map, tile);
      if (exitId === null) return;
      destination = resolveDestination(regionId, exitId);
      if (destination) onLeave(destination);
    },
  };
};
