import { CROPS, LAST_STAGE } from './crops.js';

export const MOISTURE_MS = 12_000;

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

export const advancePlots = (plots, elapsedMs) => {
  const advanced = new Map([...plots].map(([key, plot]) => [key, advancePlot(plot, elapsedMs)]));
  const changed = [...plots].some(([key, plot]) => looksDifferent(plot, advanced.get(key)));
  return { plots: advanced, changed };
};
