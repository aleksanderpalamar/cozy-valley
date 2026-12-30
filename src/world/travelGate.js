import { findExit, resolveDestination } from '../domain/regions.js';

export const createTravelGate = ({ regionId, map, onLeave, onRefuse = () => {}, checkTrip = () => ({ ok: true }) }) => {
  let destination = null;
  let refusedExit = null;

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
      if (exitId === null) refusedExit = null;
      if (exitId === null || exitId === refusedExit) return;
      const trip = resolveDestination(regionId, exitId);
      const check = checkTrip(trip);
      if (check.ok) {
        leaveTo(trip);
        return;
      }
      refusedExit = exitId;
      onRefuse(check);
    },
  };
};
