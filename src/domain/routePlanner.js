import { findDoors, resolveTripArrival } from './doors.js';
import { listFestiveGround } from './festival/festiveGround.js';
import { findPath } from './pathfinding.js';
import { regionMapOf } from './regionMaps.js';
import { REGIONS, resolveArrival } from './regions.js';

export { findPath };

const toTile = ({ column, row }) => ({ column: Math.floor(column), row });

const findExitPortals = (regionId, map) =>
  Object.entries(REGIONS[regionId].connections).map(([exitId, destination]) => ({
    regionId: destination.regionId,
    tile: toTile(map.exits.find((exit) => exit.exitId === exitId)),
    arrival: toTile(resolveArrival(regionMapOf(destination.regionId), destination.exitId)),
  }));

const findDoorPortals = (regionId, map) =>
  findDoors(regionId, map).map(({ destination, arrival }) => ({
    regionId: destination.regionId,
    tile: toTile(arrival),
    arrival: toTile(
      resolveTripArrival(destination.regionId, regionMapOf(destination.regionId), destination),
    ),
  }));

export const findPortals = (regionId) => {
  const map = regionMapOf(regionId);
  return [...findExitPortals(regionId, map), ...findDoorPortals(regionId, map)];
};

const findCrossings = (fromId, toId) => {
  const pending = [{ regionId: fromId, crossings: [] }];
  const visited = new Set([fromId]);
  for (const { regionId, crossings } of pending) {
    if (regionId === toId) return crossings;
    findPortals(regionId)
      .filter((portal) => !visited.has(portal.regionId))
      .forEach((portal) => {
        visited.add(portal.regionId);
        pending.push({ regionId: portal.regionId, crossings: [...crossings, { from: regionId, portal }] });
      });
  }
  return [];
};

const passThrough = (regionId, { column, row }) =>
  Object.freeze({ regionId, column, row, pauseMs: 0, facing: null, isDelivery: false });

const walkLeg = (regionId, start, goal) =>
  (findPath(regionMapOf(regionId), start, goal, listFestiveGround(regionId)) ?? [start, goal]).map((tile) =>
    passThrough(regionId, tile),
  );

const planLeg = (start, goal) => {
  const waypoints = [];
  let position = start;
  findCrossings(start.regionId, goal.regionId).forEach(({ from, portal }) => {
    waypoints.push(...walkLeg(from, position, portal.tile));
    position = portal.arrival;
  });
  waypoints.push(...walkLeg(goal.regionId, position, goal));
  return waypoints.slice(1, -1);
};

export const planTrip = (start, goal) =>
  Object.freeze([
    passThrough(start.regionId, start),
    passThrough(start.regionId, start),
    ...planLeg(start, goal),
    passThrough(goal.regionId, goal),
  ]);

const isRepeated = (stop, index, route) => {
  const previous = route[index - 1];
  return (
    stop.pauseMs === 0 &&
    previous?.regionId === stop.regionId &&
    previous.column === stop.column &&
    previous.row === stop.row
  );
};

export const planRoute = (stops) =>
  Object.freeze(
    stops
      .flatMap((stop, index) => [
        Object.freeze({ facing: null, isDelivery: false, ...stop }),
        ...planLeg(stop, stops[(index + 1) % stops.length]),
      ])
      .filter((stop, index, route) => !isRepeated(stop, index, route)),
  );
