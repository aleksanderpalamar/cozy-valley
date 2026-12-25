import { Weather } from './climate/weatherConfig.js';
import { ItemId } from './items.js';
import { Season } from './time/calendar.js';
import { GAME_HOUR } from './time/timeConfig.js';

export const CropId = Object.freeze({
  TURNIP: 'turnip',
  PUMPKIN: 'pumpkin',
  RADISH: 'radish',
  STRAWBERRY: 'strawberry',
  TOMATO: 'tomato',
  KALE: 'kale',
});

export const LAST_STAGE = 3;
export const FULL_PACE = 1;
export const DORMANT_PACE = 0;
const FAVORITE_WEATHER_PACE = 1.15;

const paces = (spring, summer, autumn, winter) =>
  Object.freeze({
    [Season.SPRING]: spring,
    [Season.SUMMER]: summer,
    [Season.AUTUMN]: autumn,
    [Season.WINTER]: winter,
  });

const crop = (seed, produce, stageHours, seasonPaces, favoriteWeather) =>
  Object.freeze({
    seed,
    produce,
    stageMs: stageHours * GAME_HOUR,
    paces: seasonPaces,
    favoriteWeather,
  });

const { SUNNY, PARTLY_CLOUDY, CLOUDY, RAIN, SNOW } = Weather;

export const CROPS = Object.freeze({
  [CropId.TURNIP]: crop(ItemId.TURNIP_SEEDS, ItemId.TURNIP, 2, paces(1, 0.5, 1, 0.5), CLOUDY),
  [CropId.PUMPKIN]: crop(ItemId.PUMPKIN_SEEDS, ItemId.PUMPKIN, 4, paces(0.5, 1, 1, 0.25), SUNNY),
  [CropId.RADISH]: crop(ItemId.RADISH_SEEDS, ItemId.RADISH, 1, paces(1, 0.6, 1, 0.5), RAIN),
  [CropId.STRAWBERRY]: crop(
    ItemId.STRAWBERRY_SEEDS,
    ItemId.STRAWBERRY,
    3,
    paces(1, 0.6, 0.4, DORMANT_PACE),
    PARTLY_CLOUDY,
  ),
  [CropId.TOMATO]: crop(
    ItemId.TOMATO_SEEDS,
    ItemId.TOMATO,
    3,
    paces(0.5, 1, 0.5, DORMANT_PACE),
    SUNNY,
  ),
  [CropId.KALE]: crop(ItemId.KALE_SEEDS, ItemId.KALE, 2.5, paces(0.5, DORMANT_PACE, 0.8, 1), SNOW),
});

const findCrop = (matches) => {
  const [cropId] = Object.entries(CROPS).find(([, details]) => matches(details)) ?? [];
  return cropId === undefined ? null : { cropId, ...CROPS[cropId] };
};

export const findCropOf = (itemId) => findCrop(({ produce }) => produce === itemId);

export const findCropBySeed = (itemId) => findCrop(({ seed }) => seed === itemId);

export const listBestSeasons = (cropId) =>
  Object.values(Season).filter((season) => CROPS[cropId].paces[season] === FULL_PACE);

export const seasonPaceOf = (cropId, season) => CROPS[cropId].paces[season];

export const isDormantIn = (cropId, season) => seasonPaceOf(cropId, season) === DORMANT_PACE;

export const growthPaceOf = (cropId, { season, weather }) => {
  const bonus = CROPS[cropId].favoriteWeather === weather ? FAVORITE_WEATHER_PACE : 1;
  return seasonPaceOf(cropId, season) * bonus;
};
