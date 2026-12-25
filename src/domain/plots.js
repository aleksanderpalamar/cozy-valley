import { CROPS, LAST_STAGE } from './crops.js';
import { GAME_HOUR } from './time/timeConfig.js';

export const MOISTURE_MS = 6 * GAME_HOUR;

export const plotKey = ({ column, row }) => `${column},${row}`;

export const parsePlotKey = (key) => {
  const [column, row] = key.split(',').map(Number);
  return { column, row };
};

export const createPlot = () => ({ moistureMs: 0, crop: null });

export const isWet = ({ moistureMs }) => moistureMs > 0;

export const resolveStage = ({ cropId, growthMs }) =>
  Math.min(LAST_STAGE, Math.floor(growthMs / CROPS[cropId].stageMs));

export const isMature = ({ crop }) => crop !== null && resolveStage(crop) === LAST_STAGE;

const advancePlot = (plot, elapsedMs) => {
  if (!isWet(plot)) return plot;
  const wetMs = Math.min(elapsedMs, plot.moistureMs);
  return {
    moistureMs: plot.moistureMs - wetMs,
    crop: plot.crop && { ...plot.crop, growthMs: plot.crop.growthMs + wetMs },
  };
};

const looksDifferent = (before, after) => {
  if (isWet(before) !== isWet(after)) return true;
  if (before.crop === null || after.crop === null) return before.crop !== after.crop;
  return resolveStage(before.crop) !== resolveStage(after.crop);
};

export const havePlotsChanged = (before, after) => {
  if (before === after) return false;
  if (before.size !== after.size) return true;
  return [...before].some(([key, plot]) => !after.has(key) || looksDifferent(plot, after.get(key)));
};

export const advancePlots = (plots, elapsedMs) => {
  if (![...plots.values()].some(isWet)) return plots;
  return new Map([...plots].map(([key, plot]) => [key, advancePlot(plot, elapsedMs)]));
};
