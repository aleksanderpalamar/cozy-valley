import { isWithinReach } from './npcs.js';

export const InteractionKind = Object.freeze({
  TALK: 'talk',
  DOOR: 'door',
  INSPECT: 'inspect',
  GATHER: 'gather',
  FIXTURE: 'fixture',
  ANIMAL: 'animal',
});

const DOOR_REACH = 18;
const POINT_REACH = 24;
const SPOT_REACH = 18;
const FIXTURE_REACH = 20;
const ANIMAL_REACH = 16;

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
  { villagers = [], doors = [], points = [], spots = [], fixtures = [], animals = [] },
) => {
  const [nearest] = [
    ...findTalks(position, villagers),
    ...within(position, doors, DOOR_REACH, InteractionKind.DOOR),
    ...within(position, points, POINT_REACH, InteractionKind.INSPECT),
    ...within(position, spots, SPOT_REACH, InteractionKind.GATHER),
    ...within(position, fixtures, FIXTURE_REACH, InteractionKind.FIXTURE),
    ...within(position, animals, ANIMAL_REACH, InteractionKind.ANIMAL),
  ].sort((first, second) => first.distance - second.distance);
  return nearest?.interaction ?? null;
};
