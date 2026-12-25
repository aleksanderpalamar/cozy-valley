import {
  FULL_PACE,
  findCropBySeed,
  isDormantIn,
  listBestSeasons,
  seasonPaceOf,
} from '../domain/crops.js';
import { estimateHarvest, growingTimeOf } from '../domain/harvestEstimate.js';
import { describeDate, inSeason, listSeasonNames, seasonOf } from '../domain/time/calendar.js';
import { formatTime } from '../domain/time/clock.js';
import { GAME_HOUR } from '../domain/time/timeConfig.js';

const capitalize = (text) => `${text[0].toUpperCase()}${text.slice(1)}`;

const formatHours = (gameTime) => `${gameTime / GAME_HOUR}h`.replace('.', ',');

const describeDay = ({ calendar, clock }, day) => {
  if (day === clock.day) return 'hoje';
  if (day === clock.day + 1) return 'amanhã';
  return describeDate(calendar, day);
};

const describePace = (state, cropId) => {
  const season = seasonOf(state);
  if (isDormantIn(cropId, season)) return `dorme ${inSeason(season)}`;
  return seasonPaceOf(cropId, season) < FULL_PACE ? 'cresce devagar agora' : 'boa época agora';
};

const describeEstimate = (state, cropId) => {
  const ready = estimateHarvest(state, cropId);
  if (ready === null) return 'colheita sem previsão';
  return `colheita prevista: ${describeDay(state, ready.day)}, ${formatTime(ready.minutes)}`;
};

export const describeCropPlan = (state, cropId) =>
  [
    `Melhor época: ${listSeasonNames(listBestSeasons(cropId))}`,
    `${formatHours(growingTimeOf(cropId))} de terra molhada`,
    describePace(state, cropId),
    describeEstimate(state, cropId),
  ].join(' · ');

export const describeSeed = (state, itemId) => {
  const crop = findCropBySeed(itemId);
  return crop === null ? null : describeCropPlan(state, crop.cropId);
};

export const describePlanting = (state, cropId) => {
  const season = seasonOf(state);
  if (isDormantIn(cropId, season)) {
    return `Plantado. ${capitalize(inSeason(season))}, a planta dorme na terra e volta a crescer depois, sem se perder.`;
  }
  return seasonPaceOf(cropId, season) < FULL_PACE
    ? `Plantado. ${capitalize(inSeason(season))}, esta planta cresce mais devagar.`
    : null;
};
