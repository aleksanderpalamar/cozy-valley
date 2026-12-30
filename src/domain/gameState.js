import { createBonds } from './bonds.js';
import { createClimate } from './climate/climate.js';
import { createCooking } from './cooking/skill.js';
import { createEconomy } from './commerce.js';
import { createDining } from './dining/orders.js';
import { createDrops } from './drops.js';
import { createTool, issueTools } from './durability.js';
import { createExploration } from './exploration.js';
import { createFestivals } from './festival/editions.js';
import { createHome } from './home/heirlooms.js';
import { createHomestead } from './homestead.js';
import { createInquiry } from './inquiry/inquiry.js';
import { createInventory } from './inventory.js';
import { ItemId } from './items.js';
import { createJournal } from './journal/journal.js';
import { createFolklore } from './legends/folklore.js';
import { createLibrary } from './library/reading.js';
import { createLand } from './land.js';
import { HOME_CHEST } from './loadConfig.js';
import { createLighthouse } from './lighthouse/repairs.js';
import { createNeeds } from './needs.js';
import { PrologueStatus } from './prologue/prologueStatus.js';
import { createProtagonist } from './protagonist/protagonist.js';
import { createSea } from './sea/seaState.js';
import { MAX_STAMINA } from './staminaConfig.js';
import { createStory } from './story.js';
import { createCalendar } from './time/calendar.js';
import { createClock } from './time/clock.js';
import { WATERING_CAN_CAPACITY } from './wateringCan.js';
import { createWilds } from './wilds.js';

export const HOTBAR_SIZE = 12;
export const INVENTORY_CAPACITY = 2 * HOTBAR_SIZE;

const STARTING_ITEMS = Object.freeze([
  Object.freeze(createTool(ItemId.HOE)),
  Object.freeze({ ...createTool(ItemId.WATERING_CAN), water: WATERING_CAN_CAPACITY }),
  Object.freeze({ itemId: ItemId.TURNIP_SEEDS, quantity: 15 }),
  Object.freeze({ itemId: ItemId.PUMPKIN_SEEDS, quantity: 10 }),
]);

const DEFAULT_SEED = 1;

const createSeasons = (clock, seed) => {
  const calendar = createCalendar(clock.day);
  return { calendar, climate: createClimate({ seed, calendar, day: clock.day }) };
};

export const createGameState = ({
  seed = DEFAULT_SEED,
  protagonist = createProtagonist(),
} = {}) => ({
  protagonist,
  prologue: PrologueStatus.PENDING,
  clock: createClock(),
  ...createSeasons(createClock(), seed),
  plots: new Map(),
  ...issueTools(createInventory(INVENTORY_CAPACITY, STARTING_ITEMS), 0),
  selectedSlot: 0,
  bagLevel: 0,
  homeChest: createInventory(HOME_CHEST.slots),
  stamina: MAX_STAMINA,
  needs: createNeeds(),
  economy: createEconomy(),
  quests: {},
  metNpcs: [],
  routines: {},
  exploration: createExploration(),
  story: createStory(),
  bonds: createBonds(),
  land: createLand(),
  library: createLibrary(),
  folklore: createFolklore(),
  inquiry: createInquiry(),
  journal: createJournal(),
  dining: createDining(),
  cooking: createCooking(),
  festivals: createFestivals(),
  lighthouse: createLighthouse(),
  sea: createSea(),
  drops: createDrops(),
  wilds: createWilds(),
  homestead: createHomestead(),
  home: createHome(),
  location: null,
});
