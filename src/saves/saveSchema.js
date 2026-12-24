import { CropId } from '../domain/crops.js';
import { Direction } from '../domain/direction.js';
import { INVENTORY_CAPACITY } from '../domain/gameState.js';
import { MAX_STACK } from '../domain/inventory.js';
import { ItemId } from '../domain/items.js';
import { FactId } from '../domain/lore/facts.js';
import { Activity } from '../domain/movement.js';
import { NpcId } from '../domain/npcs.js';
import { plotKey } from '../domain/plots.js';
import { PointId } from '../domain/points.js';
import { QuestId, QuestStatus } from '../domain/quests.js';
import { RegionId } from '../domain/regions.js';

const STORED_QUEST_STATUSES = Object.freeze([QuestStatus.ACTIVE, QuestStatus.COMPLETED]);

export const isRecord = (value) =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isKnown = (catalog, value) => Object.values(catalog).includes(value);
const isCount = (value) => Number.isSafeInteger(value) && value >= 0;
const isDuration = (value) => Number.isFinite(value) && value >= 0;

const isSlot = (slot) =>
  slot === null ||
  (isRecord(slot) &&
    isKnown(ItemId, slot.itemId) &&
    isCount(slot.quantity) &&
    slot.quantity > 0 &&
    slot.quantity <= MAX_STACK);

const isInventory = (inventory) =>
  Array.isArray(inventory) && inventory.length === INVENTORY_CAPACITY && inventory.every(isSlot);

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

const isRoutine = (routine) =>
  isRecord(routine) &&
  Number.isFinite(routine.x) &&
  Number.isFinite(routine.y) &&
  isCount(routine.stopIndex) &&
  isDuration(routine.restMs) &&
  isKnown(Direction, routine.facing) &&
  isKnown(Activity, routine.activity);

const isRoutineBook = (routines) =>
  isRecord(routines) &&
  Object.entries(routines).every(([npcId, routine]) => isKnown(NpcId, npcId) && isRoutine(routine));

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

export const isValidSaveData = (data) =>
  isRecord(data) &&
  isLocation(data.location) &&
  isInventory(data.inventory) &&
  isCount(data.selectedSlot) &&
  data.selectedSlot < INVENTORY_CAPACITY &&
  isCount(data.balance) &&
  isPlotList(data.plots) &&
  isQuestLog(data.quests) &&
  Array.isArray(data.metNpcs) &&
  data.metNpcs.every((npcId) => isKnown(NpcId, npcId)) &&
  isRoutineBook(data.routines) &&
  isExploration(data.exploration);
