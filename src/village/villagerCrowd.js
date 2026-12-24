import { NPC_ROUTES } from '../domain/npcRoutes.js';
import { advanceRoutine, createRoutine } from '../domain/npcRoutine.js';

export const createVillagerCrowd = (npcIds, map) => {
  const isSolid = ({ column, row }) => map.solid[row]?.[column] ?? true;
  let villagers = npcIds.map((npcId) => ({ npcId, ...createRoutine(NPC_ROUTES[npcId]) }));

  return {
    get villagers() {
      return villagers;
    },
    find: (npcId) => villagers.find((villager) => villager.npcId === npcId) ?? null,
    advance(elapsedMs, visitor) {
      const surroundings = { isSolid, visitor };
      villagers = villagers.map((villager) =>
        advanceRoutine(villager, NPC_ROUTES[villager.npcId], elapsedMs, surroundings),
      );
    },
  };
};
