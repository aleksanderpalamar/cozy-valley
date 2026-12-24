import { findCompanions, keepCompany } from '../domain/companionship.js';
import { NPC_ROUTES } from '../domain/npcRoutes.js';
import { advanceRoutine, createRoutine, isDelivering } from '../domain/npcRoutine.js';
import { NpcId } from '../domain/npcs.js';
import { regionMapOf } from '../domain/regionMaps.js';

const regionOf = ({ npcId, stopIndex }) => NPC_ROUTES[npcId][stopIndex].regionId;

const isSolidIn = (regionId) => {
  const { solid } = regionMapOf(regionId);
  return ({ column, row }) => solid[row]?.[column] ?? true;
};

const toPair = (first, second) => [first.npcId, second.npcId];

export const createVillagerCrowd = ({ regionId, routines = {} }) => {
  let everyone = Object.values(NpcId).map((npcId) => ({
    npcId,
    ...(routines[npcId] ?? createRoutine(NPC_ROUTES[npcId])),
  }));

  const neighborsOf = (npc) => everyone.filter((other) => regionOf(other) === regionOf(npc));
  const listVillagers = () => {
    const present = everyone.filter((npc) => regionOf(npc) === regionId);
    return present.map((npc) => keepCompany(npc, present));
  };
  let villagers = listVillagers();
  const find = (npcId) => villagers.find((villager) => villager.npcId === npcId) ?? null;

  const advanceOne = (npc, elapsedMs, visitor, partnerId) => {
    const currentId = regionOf(npc);
    return advanceRoutine(npc, NPC_ROUTES[npc.npcId], elapsedMs, {
      isSolid: isSolidIn(currentId),
      visitor: currentId === regionId ? visitor : null,
      isEngaged: npc.npcId === partnerId,
    });
  };

  return {
    find,
    get villagers() {
      return villagers;
    },
    get routines() {
      return Object.fromEntries(everyone.map((npc) => [npc.npcId, npc]));
    },
    get meetings() {
      return everyone.flatMap((npc, index) =>
        findCompanions(npc, neighborsOf(npc))
          .filter((other) => everyone.indexOf(other) > index)
          .map((other) => toPair(npc, other)),
      );
    },
    companionsOf(npcId) {
      const npc = find(npcId);
      return npc ? findCompanions(npc, villagers).map((other) => other.npcId) : [];
    },
    isDelivering: (villager) => isDelivering(villager, NPC_ROUTES[villager.npcId]),
    advance(elapsedMs, visitor, partnerId = null) {
      everyone = everyone.map((npc) => advanceOne(npc, elapsedMs, visitor, partnerId));
      villagers = listVillagers();
    },
  };
};
