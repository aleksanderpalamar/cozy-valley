import { CropId } from '../domain/crops.js';
import { Direction } from '../domain/direction.js';
import { HOTBAR_SIZE, INVENTORY_CAPACITY } from '../domain/gameState.js';
import { FactId } from '../domain/lore/facts.js';
import { Activity } from '../domain/movement.js';
import { NPC_AGENDAS } from '../domain/npcSchedules.js';
import { NpcMode } from '../domain/npcDay.js';
import { MAX_NEED, Need } from '../domain/needsConfig.js';
import { NpcId } from '../domain/npcs.js';
import { MOISTURE_MS, plotKey } from '../domain/plots.js';
import { PointId } from '../domain/points.js';
import { PROPERTY_ID } from '../domain/property.js';
import { regionMapOf } from '../domain/regionMaps.js';
import { RegionId } from '../domain/regions.js';
import { isPrologueStatus } from '../domain/prologue/prologueStatus.js';
import { isProtagonist } from '../domain/protagonist/protagonist.js';
import { BAG_CAPACITIES, HOME_CHEST } from '../domain/loadConfig.js';
import { MAX_STAMINA } from '../domain/staminaConfig.js';
import { DAY_MINUTES } from '../domain/time/timeConfig.js';
import { areBonds } from './bondsSchema.js';
import { areSeasonsCoherent, isCalendar, isClimate } from './climateSchema.js';
import { isCooking } from './cookingSchema.js';
import { isDining } from './diningSchema.js';
import { areFestivals } from './festivalSchema.js';
import { isFolklore, isFolkloreCoherent } from './folkloreSchema.js';
import { isHome } from './homeSchema.js';
import { isHomestead, isLand } from './homesteadSchema.js';
import { isInquiry, isInquiryCoherent } from './inquirySchema.js';
import { isJournal, isJournalCoherent } from './journalSchema.js';
import { isLibrary, isLibraryCoherent } from './librarySchema.js';
import { isLighthouse, isLighthouseCoherent } from './lighthouseSchema.js';
import { isProgressCoherent, isQuestLog } from './progressSchema.js';
import { areDrops } from './dropsSchema.js';
import { isSea } from './seaSchema.js';
import { isStory } from './storySchema.js';
import { isCount, isDuration, isInside, isKnown, isRecord, isSlotList } from './schemaChecks.js';
import { areToolsCoherent } from './toolsSchema.js';
import { areWilds, areWildsCoherent } from './wildsSchema.js';

const isCrop = (crop) =>
  crop === null || (isRecord(crop) && isKnown(CropId, crop.cropId) && isDuration(crop.growthMs));

const isPlot = (plot) =>
  isRecord(plot) &&
  isInside(regionMapOf(PROPERTY_ID), plot) &&
  isDuration(plot.moistureMs) &&
  plot.moistureMs <= MOISTURE_MS &&
  isCrop(plot.crop);

const isPlotList = (plots) =>
  Array.isArray(plots) &&
  plots.every(isPlot) &&
  new Set(plots.map(plotKey)).size === plots.length;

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

const isBelow = (value, limit) => isCount(value) && value < limit;

const SECTION_CHECKS = Object.freeze({
  protagonist: ({ protagonist }) => isProtagonist(protagonist),
  prologue: ({ prologue }) => isPrologueStatus(prologue),
  clock: ({ clock }) => isClock(clock),
  calendar: ({ calendar }) => isCalendar(calendar),
  climate: ({ climate }) => isClimate(climate),
  location: ({ location }) => isLocation(location),
  inventory: ({ inventory }) => isSlotList(inventory, INVENTORY_CAPACITY),
  lastToolId: ({ lastToolId }) => isCount(lastToolId),
  selectedSlot: ({ selectedSlot }) => isBelow(selectedSlot, HOTBAR_SIZE),
  bagLevel: ({ bagLevel }) => isBelow(bagLevel, BAG_CAPACITIES.length),
  homeChest: ({ homeChest }) => isSlotList(homeChest, HOME_CHEST.slots),
  stamina: ({ stamina }) => isDuration(stamina) && stamina <= MAX_STAMINA,
  needs: ({ needs }) => areNeeds(needs),
  balance: ({ balance }) => isCount(balance),
  plots: ({ plots }) => isPlotList(plots),
  quests: ({ quests }) => isQuestLog(quests),
  metNpcs: ({ metNpcs }) => isUniqueList(NpcId, metNpcs),
  routines: ({ routines }) => isRoutineBook(routines),
  exploration: ({ exploration }) => isExploration(exploration),
  story: ({ story }) => isStory(story),
  bonds: ({ bonds }) => areBonds(bonds),
  land: ({ land }) => isLand(land),
  library: ({ library }) => isLibrary(library),
  folklore: ({ folklore }) => isFolklore(folklore),
  inquiry: ({ inquiry }) => isInquiry(inquiry),
  journal: ({ journal }) => isJournal(journal),
  dining: ({ dining }) => isDining(dining),
  cooking: ({ cooking }) => isCooking(cooking),
  festivals: ({ festivals }) => areFestivals(festivals),
  lighthouse: ({ lighthouse }) => isLighthouse(lighthouse),
  sea: ({ sea }) => isSea(sea),
  drops: ({ drops }) => areDrops(drops),
  wilds: ({ wilds }) => areWilds(wilds),
  homestead: ({ homestead }) => isHomestead(homestead),
  home: ({ home }) => isHome(home),
});

const COHERENCE_CHECKS = Object.freeze({
  progress: isProgressCoherent,
  seasons: areSeasonsCoherent,
  terrain: areWildsCoherent,
  tools: areToolsCoherent,
  learning: isLibraryCoherent,
  legends: isFolkloreCoherent,
  investigation: isInquiryCoherent,
  notes: isJournalCoherent,
  beacon: isLighthouseCoherent,
});
const NOT_A_SAVE = Object.freeze(['format']);

const listFailures = (checks, data) =>
  Object.keys(checks).filter((section) => !checks[section](data));

export const SAVE_SECTIONS = Object.freeze([
  ...NOT_A_SAVE,
  ...Object.keys(SECTION_CHECKS),
  ...Object.keys(COHERENCE_CHECKS),
]);

export const findSaveIssues = (data) => {
  if (!isRecord(data)) return NOT_A_SAVE;
  const failures = listFailures(SECTION_CHECKS, data);
  return failures.length > 0 ? failures : listFailures(COHERENCE_CHECKS, data);
};

export const isValidSaveData = (data) => findSaveIssues(data).length === 0;
