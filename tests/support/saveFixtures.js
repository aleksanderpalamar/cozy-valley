import { advanceClimate } from '../../src/domain/climate/climate.js';
import { CropId } from '../../src/domain/crops.js';
import { Direction } from '../../src/domain/direction.js';
import { createGameState } from '../../src/domain/gameState.js';
import { addItem } from '../../src/domain/inventory.js';
import { ItemId } from '../../src/domain/items.js';
import { placeNpc } from '../../src/domain/npcDay.js';
import { NpcId } from '../../src/domain/npcs.js';
import { PrologueStatus } from '../../src/domain/prologue/prologueStatus.js';
import { createProtagonist } from '../../src/domain/protagonist/protagonist.js';
import { QuestId, QuestStatus } from '../../src/domain/quests.js';
import { RegionId } from '../../src/domain/regions.js';
import { SAVE_MIGRATIONS } from '../../src/saves/saveMigrations.js';
import { withPracticalLessons } from './learned.js';

export const withMigratedDefaults = (state) => {
  const { clock, stamina, economy } = state;
  const { calendar, climate } = SAVE_MIGRATIONS[9]({ clock, stamina, balance: economy.balance });
  return { ...state, calendar, climate, protagonist: createProtagonist({ name: 'Raposinha' }) };
};

const createSavedRoutine = (npcId, clock) => {
  const { route, npcId: _, ...routine } = placeNpc(npcId, clock);
  return routine;
};

export const createAdvancedState = () => {
  const fresh = withPracticalLessons(createGameState());
  const clock = { day: 3, minutes: 612.25 };
  const tended = { ...clock, growthMs: 0 };
  const climate = advanceClimate(fresh.climate, fresh.calendar, clock.day);
  return {
    ...fresh,
    prologue: PrologueStatus.DONE,
    clock,
    climate,
    plots: new Map([
      ['28,10', { moistureMs: 5272.19, crop: { cropId: CropId.TURNIP, growthMs: 6727.8 } }],
      ['29,10', { moistureMs: 0, crop: null }],
    ]),
    wilds: { growthMs: 0, tended: { '28,10': tended, '29,10': tended } },
    inventory: addItem(fresh.inventory, ItemId.RADISH, 4).inventory,
    selectedSlot: 3,
    economy: { ...fresh.economy, balance: 145 },
    quests: { [QuestId.SOUP]: QuestStatus.COMPLETED, [QuestId.LANTERN]: QuestStatus.ACTIVE },
    metNpcs: [NpcId.AMORA, NpcId.TICO],
    routines: { [NpcId.TICO]: createSavedRoutine(NpcId.TICO, clock) },
    location: { regionId: RegionId.VILLAGE, column: 20.25, row: 23.5, facing: Direction.LEFT },
  };
};

export const createMemoryStorage = (records = {}) => {
  const slots = { current: null, previous: null, farewell: null, damaged: null, ...records };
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
