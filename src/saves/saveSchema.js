import { CropId } from '../domain/crops.js';
import { Direction } from '../domain/direction.js';
import { HOTBAR_SIZE, INVENTORY_CAPACITY } from '../domain/gameState.js';
import { FactId } from '../domain/lore/facts.js';
import { Activity } from '../domain/movement.js';
import { NPC_AGENDAS } from '../domain/npcSchedules.js';
import { NpcMode } from '../domain/npcDay.js';
import { MAX_NEED, Need } from '../domain/needsConfig.js';
import { NpcId } from '../domain/npcs.js';
import { plotKey } from '../domain/plots.js';
import { PointId } from '../domain/points.js';
import { QuestId, QuestStatus } from '../domain/quests.js';
import { RegionId } from '../domain/regions.js';
import { BAG_CAPACITIES, HOME_CHEST } from '../domain/loadConfig.js';
import { MAX_STAMINA } from '../domain/staminaConfig.js';
import { DAY_MINUTES } from '../domain/time/timeConfig.js';
import { areBonds } from './bondsSchema.js';
import { isHomestead, isLand } from './homesteadSchema.js';
import { isStory } from './storySchema.js';
import { isCount, isDuration, isKnown, isRecord, isSlotList } from './schemaChecks.js';

export { isRecord };

const STORED_QUEST_STATUSES = Object.freeze([QuestStatus.ACTIVE, QuestStatus.COMPLETED]);

const isCrop = (crop) =>
  crop === null || (isRecord(crop) && isKnown(CropId, crop.cropId) && isDuration(crop.growthMs));

const isPlot = (plot) =>
  isRecord(plot) &&
  isCount(plot.column) &&
  isCount(plot.row) &&
  isDuration(plot.moistureMs) &&
  isCrop(plot.crop);

const isPlotList = (plots) =>
  Array.isArray(plots) &&
  plots.every(isPlot) &&
  new Set(plots.map(plotKey)).size === plots.length;

const isQuestLog = (quests) =>
  isRecord(quests) &&
  Object.entries(quests).every(
    ([questId, status]) => isKnown(QuestId, questId) && STORED_QUEST_STATUSES.includes(status),
  );

const isLocation = (location) =>
  location === null ||
  (isRecord(location) &&
    isKnown(RegionId, location.regionId) &&
    Number.isFinite(location.column) &&
    Number.isFinite(location.row) &&
    isKnown(Direction, location.facing));

const isClock = (clock) =>
  isRecord(clock) &&
  isCount(clock.day) &&
  clock.day >= 1 &&
  isDuration(clock.minutes) &&
  clock.minutes < DAY_MINUTES;

const isRoutine = (npcId, routine) =>
  isRecord(routine) &&
  isKnown(RegionId, routine.regionId) &&
  isCount(routine.blockIndex) &&
  routine.blockIndex < NPC_AGENDAS[npcId].length &&
  isKnown(NpcMode, routine.mode) &&
  Number.isFinite(routine.x) &&
  Number.isFinite(routine.y) &&
  isCount(routine.stopIndex) &&
  isDuration(routine.restMs) &&
  isKnown(Direction, routine.facing) &&
  isKnown(Activity, routine.activity);

const isRoutineBook = (routines) =>
  isRecord(routines) &&
  Object.entries(routines).every(([npcId, routine]) => isKnown(NpcId, npcId) && isRoutine(npcId, routine));

const isUniqueList = (catalog, values) =>
  Array.isArray(values) &&
  values.every((value) => isKnown(catalog, value)) &&
  new Set(values).size === values.length;

const isExploration = (exploration) =>
  isRecord(exploration) &&
  isUniqueList(RegionId, exploration.visited) &&
  isUniqueList(PointId, exploration.inspected) &&
  isUniqueList(FactId, exploration.facts) &&
  isRecord(exploration.gathered) &&
  Object.values(exploration.gathered).every(isDuration);

const areNeeds = (needs) =>
  isRecord(needs) &&
  Object.values(Need).every((need) => isDuration(needs[need]) && needs[need] <= MAX_NEED);

export const isValidSaveData = (data) =>
  isRecord(data) &&
  isClock(data.clock) &&
  isLocation(data.location) &&
  isSlotList(data.inventory, INVENTORY_CAPACITY) &&
  isCount(data.selectedSlot) &&
  data.selectedSlot < HOTBAR_SIZE &&
  isCount(data.bagLevel) &&
  data.bagLevel < BAG_CAPACITIES.length &&
  isSlotList(data.homeChest, HOME_CHEST.slots) &&
  isDuration(data.stamina) &&
  data.stamina <= MAX_STAMINA &&
  areNeeds(data.needs) &&
  isCount(data.balance) &&
  isPlotList(data.plots) &&
  isQuestLog(data.quests) &&
  Array.isArray(data.metNpcs) &&
  data.metNpcs.every((npcId) => isKnown(NpcId, npcId)) &&
  isRoutineBook(data.routines) &&
  isExploration(data.exploration) &&
  isStory(data.story) &&
  areBonds(data.bonds) &&
  isLand(data.land) &&
  isHomestead(data.homestead);
