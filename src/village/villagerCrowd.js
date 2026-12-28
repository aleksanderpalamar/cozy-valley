import { findCompanions, keepCompany } from '../domain/companionship.js';
import { doingOf } from '../domain/npcAgenda.js';
import { advanceNpc, isAtHome, isHandingLetter, resumeNpc } from '../domain/npcDay.js';
import { NpcId } from '../domain/npcs.js';
import { regionMapOf } from '../domain/regionMaps.js';
import { listSleepers } from '../domain/sleep/sleepers.js';

const isSolidIn = (regionId) => {
  const { solid } = regionMapOf(regionId);
  return ({ column, row }) => solid[row]?.[column] ?? true;
};

const isOutIn = (regionId) => (npc) => npc.regionId === regionId && !isAtHome(npc);

const toPair = (first, second) => [first.npcId, second.npcId];

const NO_HABITS = Object.freeze([]);

export const createVillagerCrowd = ({
  regionId,
  clock,
  routines = {},
  habits = () => NO_HABITS,
}) => {
  let everyone = Object.values(NpcId).map((npcId) =>
    resumeNpc(npcId, routines[npcId], clock, habits()),
  );

  const listVillagers = () => {
    const present = everyone.filter(isOutIn(regionId));
    return present.map((npc) => keepCompany(npc, present));
  };
  let villagers = listVillagers();
  let sleepers = listSleepers(everyone, regionId);
  const find = (npcId) => villagers.find((villager) => villager.npcId === npcId) ?? null;

  const observe = (npc, visitor, partnerId) => ({
    isSolid: isSolidIn(npc.regionId),
    visitor: isOutIn(regionId)(npc) ? visitor : null,
    isEngaged: npc.npcId === partnerId,
  });

  return {
    find,
    get villagers() {
      return villagers;
    },
    get sleepers() {
      return sleepers;
    },
    get routines() {
      return Object.fromEntries(everyone.map((npc) => [npc.npcId, npc]));
    },
    get meetings() {
      return everyone.flatMap((npc, index) =>
        findCompanions(npc, isAtHome(npc) ? [] : everyone.filter(isOutIn(npc.regionId)))
          .filter((other) => everyone.indexOf(other) > index)
          .map((other) => toPair(npc, other)),
      );
    },
    companionsOf(npcId) {
      const npc = find(npcId);
      return npc ? findCompanions(npc, villagers).map((other) => other.npcId) : [];
    },
    doingOf(npcId) {
      const npc = find(npcId);
      return npc && doingOf(npc);
    },
    isDelivering: isHandingLetter,
    gather(guests) {
      everyone = everyone.map((npc) => guests[npc.npcId] ?? npc);
      villagers = listVillagers();
    },
    advance(now, elapsedMs, visitor, partnerId = null) {
      const current = habits();
      everyone = everyone.map((npc) =>
        advanceNpc(npc, now, elapsedMs, observe(npc, visitor, partnerId), current),
      );
      villagers = listVillagers();
      sleepers = listSleepers(everyone, regionId);
    },
  };
};
