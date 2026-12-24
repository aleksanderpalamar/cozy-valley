import { NPC_ROUTES } from '../domain/npcRoutes.js';
import { advanceRoutine, createRoutine, isDelivering } from '../domain/npcRoutine.js';

export const createVillagerCrowd = (npcIds, map, routines = {}) => {
  const isSolid = ({ column, row }) => map.solid[row]?.[column] ?? true;
  let villagers = npcIds.map((npcId) => ({
    npcId,
    ...(routines[npcId] ?? createRoutine(NPC_ROUTES[npcId])),
  }));

  return {
    get villagers() {
      return villagers;
    },
    get routines() {
      return Object.fromEntries(villagers.map((villager) => [villager.npcId, villager]));
    },
    isDelivering: (villager) => isDelivering(villager, NPC_ROUTES[villager.npcId]),
    find: (npcId) => villagers.find((villager) => villager.npcId === npcId) ?? null,
    advance(elapsedMs, visitor) {
      const surroundings = { isSolid, visitor };
      villagers = villagers.map((villager) =>
        advanceRoutine(villager, NPC_ROUTES[villager.npcId], elapsedMs, surroundings),
      );
    },
  };
};
