import { isWithinReach } from './npcs.js';

export const InteractionKind = Object.freeze({
  TALK: 'talk',
  DOOR: 'door',
  INSPECT: 'inspect',
  GATHER: 'gather',
});

const DOOR_REACH = 18;
const POINT_REACH = 24;
const SPOT_REACH = 18;

const distanceBetween = (first, second) => Math.hypot(first.x - second.x, first.y - second.y);

const within = (position, places, reach, kind) =>
  places
    .map((place) => ({
      distance: distanceBetween(place, position),
      interaction: { kind, ...place },
    }))
    .filter(({ distance }) => distance <= reach);

const findTalks = (position, villagers) =>
  villagers
    .filter((villager) => isWithinReach(villager, position))
    .map((villager) => ({
      distance: distanceBetween(villager, position),
      interaction: { kind: InteractionKind.TALK, npcId: villager.npcId },
    }));

export const resolveInteraction = (
  position,
  { villagers = [], doors = [], points = [], spots = [] },
) => {
  const [nearest] = [
    ...findTalks(position, villagers),
    ...within(position, doors, DOOR_REACH, InteractionKind.DOOR),
    ...within(position, points, POINT_REACH, InteractionKind.INSPECT),
    ...within(position, spots, SPOT_REACH, InteractionKind.GATHER),
  ].sort((first, second) => first.distance - second.distance);
  return nearest?.interaction ?? null;
};
