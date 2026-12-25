import { dryingPaceOf } from './climate/fieldWeather.js';
import { Weather } from './climate/weatherConfig.js';
import { CROPS, LAST_STAGE, growthPaceOf } from './crops.js';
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

const grow = (crop, wetMs, field) =>
  crop && { ...crop, growthMs: crop.growthMs + wetMs * growthPaceOf(crop.cropId, field) };

const soak = ({ crop }, elapsedMs, field) => ({
  moistureMs: MOISTURE_MS,
  crop: grow(crop, elapsedMs, field),
});

const dry = ({ moistureMs, crop }, elapsedMs, field) => {
  const pace = dryingPaceOf(field);
  const wetMs = Math.min(elapsedMs, moistureMs / pace);
  return {
    moistureMs: wetMs < elapsedMs ? 0 : Math.max(0, moistureMs - wetMs * pace),
    crop: grow(crop, wetMs, field),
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

const advancePlot = (plot, elapsedMs, field) => {
  if (field.weather === Weather.RAIN) return soak(plot, elapsedMs, field);
  return isWet(plot) ? dry(plot, elapsedMs, field) : plot;
};

export const advancePlots = (plots, elapsedMs, field) => {
  const isRaining = field.weather === Weather.RAIN;
  if (plots.size === 0 || (!isRaining && ![...plots.values()].some(isWet))) return plots;
  return new Map([...plots].map(([key, plot]) => [key, advancePlot(plot, elapsedMs, field)]));
};
