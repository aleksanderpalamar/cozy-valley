import { isWithinReach } from './npcs.js';

export const InteractionKind = Object.freeze({
  TALK: 'talk',
  DOOR: 'door',
});

const DOOR_REACH = 18;

const distanceBetween = (first, second) => Math.hypot(first.x - second.x, first.y - second.y);

export const resolveInteraction = (position, villagers, doors) => {
  const talks = villagers
    .filter((villager) => isWithinReach(villager, position))
    .map((villager) => ({
      distance: distanceBetween(villager, position),
      interaction: { kind: InteractionKind.TALK, npcId: villager.npcId },
    }));
  const entrances = doors
    .map((door) => ({
      distance: distanceBetween(door, position),
      interaction: { kind: InteractionKind.DOOR, ...door },
    }))
    .filter(({ distance }) => distance <= DOOR_REACH);

  const [nearest] = [...talks, ...entrances].sort((a, b) => a.distance - b.distance);
  return nearest?.interaction ?? null;
};
