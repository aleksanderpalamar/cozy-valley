import { createGameState } from '../domain/gameState.js';
import { NPC_ROUTES } from '../domain/npcRoutes.js';
import { parsePlotKey, plotKey } from '../domain/plots.js';

const captureRoutine = ({ x, y, stopIndex, restMs, facing, activity }) => ({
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
  location: state.location,
  inventory: state.inventory,
  selectedSlot: state.selectedSlot,
  balance: state.economy.balance,
  plots: [...state.plots].map(([key, { moistureMs, crop }]) => ({
    ...parsePlotKey(key),
    moistureMs,
    crop,
  })),
  quests: state.quests,
  metNpcs: state.metNpcs,
  routines: mapValues(state.routines, captureRoutine),
});

const restorePlots = (plots) =>
  new Map(plots.map(({ column, row, ...plot }) => [plotKey({ column, row }), plot]));

const restoreRoutines = (routines) =>
  Object.fromEntries(
    Object.entries(routines).filter(
      ([npcId, { stopIndex }]) => stopIndex < NPC_ROUTES[npcId].length,
    ),
  );

export const restoreGameState = ({ balance, plots, routines, ...data }) => {
  const fresh = createGameState();
  return {
    ...fresh,
    ...data,
    economy: { ...fresh.economy, balance },
    plots: restorePlots(plots),
    routines: restoreRoutines(routines),
  };
};
