import { createGameState } from '../domain/gameState.js';
import { isGatherSpot } from '../domain/gatherSpots.js';
import { isHarvestNode } from '../domain/harvesting.js';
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

export const captureSaveData = (state) => ({
  clock: state.clock,
  location: state.location,
  inventory: state.inventory,
  selectedSlot: state.selectedSlot,
  bagLevel: state.bagLevel,
  homeChest: state.homeChest,
  stamina: state.stamina,
  needs: state.needs,
  balance: state.economy.balance,
  plots: [...state.plots].map(([key, { moistureMs, crop }]) => ({
    ...parsePlotKey(key),
    moistureMs,
    crop,
  })),
  quests: state.quests,
  metNpcs: state.metNpcs,
  routines: mapValues(state.routines, captureRoutine),
  exploration: state.exploration,
  story: state.story,
  bonds: state.bonds,
  land: state.land,
  homestead: state.homestead,
});

const restorePlots = (plots) =>
  new Map(plots.map(({ column, row, ...plot }) => [plotKey({ column, row }), plot]));

const keepKeys = (record, isKnown) =>
  Object.fromEntries(Object.entries(record).filter(([key]) => isKnown(key)));

const restoreExploration = ({ gathered, ...exploration }) => ({
  ...exploration,
  gathered: keepKeys(gathered, isGatherSpot),
});

const restoreLocation = (location, { buildings }) => {
  const kind = location && buildings.find(({ buildingId }) => buildingId === location.buildingId)?.kind;
  const needsBuilding = Object.values(STRUCTURES).some(
    ({ interiorId }) => interiorId !== null && interiorId === location?.regionId,
  );
  if (!needsBuilding) return location;
  return kind && STRUCTURES[kind].interiorId === location.regionId ? location : null;
};

export const restoreGameState = ({ balance, plots, exploration, land, ...data }) => {
  const fresh = createGameState();
  return {
    ...fresh,
    ...data,
    economy: { ...fresh.economy, balance },
    plots: restorePlots(plots),
    exploration: restoreExploration(exploration),
    land: { cleared: keepKeys(land.cleared, isHarvestNode) },
    location: restoreLocation(data.location, data.homestead),
  };
};
