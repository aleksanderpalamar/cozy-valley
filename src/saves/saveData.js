import { createGameState } from '../domain/gameState.js';
import { isGatherSpot } from '../domain/gatherSpots.js';
import { isOnProperty, PROPERTY_ID } from '../domain/property.js';
import { returnSafely } from '../domain/sea/safeReturn.js';
import { isHarvestNode } from '../domain/harvesting.js';
import { regionMapOf } from '../domain/regionMaps.js';
import { STRUCTURES } from '../domain/structures.js';
import { parsePlotKey, plotKey } from '../domain/plots.js';

const captureRoutine = ({
  regionId,
  blockIndex,
  mode,
  x,
  y,
  stopIndex,
  restMs,
  facing,
  activity,
}) => ({
  regionId,
  blockIndex,
  mode,
  x,
  y,
  stopIndex,
  restMs,
  facing,
  activity,
});

const mapValues = (record, project) =>
  Object.fromEntries(Object.entries(record).map(([key, value]) => [key, project(value)]));

const PLAIN_FIELDS = Object.freeze([
  'protagonist',
  'prologue',
  'clock',
  'calendar',
  'climate',
  'location',
  'inventory',
  'lastToolId',
  'selectedSlot',
  'bagLevel',
  'homeChest',
  'stamina',
  'needs',
  'quests',
  'metNpcs',
  'routines',
  'exploration',
  'story',
  'bonds',
  'land',
  'library',
  'folklore',
  'inquiry',
  'journal',
  'dining',
  'cooking',
  'festivals',
  'lighthouse',
  'sea',
  'drops',
  'wilds',
  'homestead',
  'home',
]);

const pickFields = (record) =>
  Object.fromEntries(PLAIN_FIELDS.map((field) => [field, record[field]]));

export const captureSaveData = (state) => ({
  ...pickFields(state),
  balance: state.economy.balance,
  plots: [...state.plots].map(([key, { moistureMs, crop }]) => ({
    ...parsePlotKey(key),
    moistureMs,
    crop,
  })),
  routines: mapValues(state.routines, captureRoutine),
});

const restorePlots = (plots) =>
  new Map(plots.map(({ column, row, ...plot }) => [plotKey({ column, row }), plot]));

const keepKeys = (record, isKnown) =>
  Object.fromEntries(Object.entries(record).filter(([key]) => isKnown(key)));

const restoreExploration = ({ gathered, ...exploration }) => ({
  ...exploration,
  gathered: keepKeys(gathered, isGatherSpot),
});

const restoreWilds = ({ growthMs, tended }) => ({
  growthMs,
  tended: keepKeys(tended, (key) => isOnProperty(PROPERTY_ID, parsePlotKey(key))),
});

const isOnMap = ({ regionId, column, row }) => {
  const map = regionMapOf(regionId);
  return column >= 0 && column < map.columns && row >= 0 && row < map.rows;
};

const isInsideBuilding = ({ regionId, buildingId }, { buildings }) => {
  const needsBuilding = Object.values(STRUCTURES).some(({ interiorId }) => interiorId === regionId);
  if (!needsBuilding) return true;
  const kind = buildings.find((building) => building.buildingId === buildingId)?.kind;
  return kind !== undefined && STRUCTURES[kind].interiorId === regionId;
};

const restoreLocation = (location, homestead) => {
  if (location === null || !isOnMap(location)) return null;
  return isInsideBuilding(location, homestead) ? location : null;
};

export const restoreGameState = ({ balance, plots, ...saved }) => {
  const fresh = createGameState();
  const data = pickFields(saved);
  return returnSafely({
    ...fresh,
    ...data,
    economy: { ...fresh.economy, balance },
    plots: restorePlots(plots),
    exploration: restoreExploration(data.exploration),
    land: { cleared: keepKeys(data.land.cleared, isHarvestNode) },
    wilds: restoreWilds(data.wilds),
    location: restoreLocation(data.location, data.homestead),
  });
};
