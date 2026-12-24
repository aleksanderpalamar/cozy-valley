export const NpcId = Object.freeze({
  BENTO: 'bento',
  AMORA: 'amora',
  TICO: 'tico',
});

export const NPCS = Object.freeze({
  [NpcId.BENTO]: Object.freeze({ name: 'Bento', role: 'Comerciante', isMerchant: true }),
  [NpcId.AMORA]: Object.freeze({ name: 'Dona Amora', role: 'Cozinheira', isMerchant: false }),
  [NpcId.TICO]: Object.freeze({ name: 'Tico', role: 'Pequeno explorador', isMerchant: false }),
});

const TALK_DISTANCE = 28;

export const isWithinReach = (npc, position) =>
  Math.hypot(npc.x - position.x, npc.y - position.y) <= TALK_DISTANCE;

export const findNearbyNpc = (villagers, position) => {
  const distanceTo = ({ x, y }) => Math.hypot(x - position.x, y - position.y);
  const [nearest] = villagers
    .filter((npc) => isWithinReach(npc, position))
    .sort((first, second) => distanceTo(first) - distanceTo(second));
  return nearest?.npcId ?? null;
};
