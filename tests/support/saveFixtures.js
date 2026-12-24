import { CropId } from '../../src/domain/crops.js';
import { Direction } from '../../src/domain/direction.js';
import { createGameState } from '../../src/domain/gameState.js';
import { addItem } from '../../src/domain/inventory.js';
import { ItemId } from '../../src/domain/items.js';
import { NPC_ROUTES } from '../../src/domain/npcRoutes.js';
import { createRoutine } from '../../src/domain/npcRoutine.js';
import { NpcId } from '../../src/domain/npcs.js';
import { QuestId, QuestStatus } from '../../src/domain/quests.js';
import { RegionId } from '../../src/domain/regions.js';

export const createAdvancedState = () => {
  const fresh = createGameState();
  return {
    ...fresh,
    plots: new Map([
      ['28,10', { moistureMs: 5272.19, crop: { cropId: CropId.TURNIP, growthMs: 6727.8 } }],
      ['29,10', { moistureMs: 0, crop: null }],
    ]),
    inventory: addItem(fresh.inventory, ItemId.RADISH, 4).inventory,
    selectedSlot: 3,
    economy: { ...fresh.economy, balance: 145 },
    quests: { [QuestId.SOUP]: QuestStatus.COMPLETED, [QuestId.LANTERN]: QuestStatus.ACTIVE },
    metNpcs: [NpcId.AMORA, NpcId.TICO],
    routines: { [NpcId.TICO]: createRoutine(NPC_ROUTES[NpcId.TICO]) },
    location: { regionId: RegionId.VILLAGE, column: 20.25, row: 23.5, facing: Direction.LEFT },
  };
};

export const createMemoryStorage = (records = {}) => {
  const slots = { current: null, previous: null, farewell: null, ...records };
  const storage = {
    slots,
    writes: 0,
    failure: null,
    async read() {
      if (storage.failure) throw storage.failure;
      return { ...slots };
    },
    async stash(farewell) {
      if (storage.failure) throw storage.failure;
      slots.farewell = farewell;
    },
    async write(decide) {
      if (storage.failure) throw storage.failure;
      const next = decide({ ...slots });
      if (next === null) return false;
      Object.assign(slots, next);
      storage.writes += 1;
      return true;
    },
  };
  return storage;
};

export const createMemoryDatabase = () => {
  const storages = new Map();
  return {
    slot(slotId) {
      if (!storages.has(slotId)) storages.set(slotId, createMemoryStorage());
      return storages.get(slotId);
    },
  };
};
