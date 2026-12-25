import {
  CROPS,
  FULL_PACE,
  isDormantIn,
  seasonPaceOf,
} from '../domain/crops.js';
import { describeForecast } from '../domain/climate/forecast.js';
import { describeDate, seasonOf } from '../domain/time/calendar.js';
import { describeCropPlan } from '../farming/describeSeed.js';
import { ITEM_CATALOG } from '../itemCatalog.js';

const AlmanacSection = Object.freeze({
  THRIVING: 'Boa época agora',
  SLOW: 'Crescem devagar agora',
  DORMANT: 'Dormem nesta estação',
});
const SECTION_ORDER = Object.freeze(Object.values(AlmanacSection));

const sectionOf = (cropId, season) => {
  if (isDormantIn(cropId, season)) return AlmanacSection.DORMANT;
  return seasonPaceOf(cropId, season) < FULL_PACE ? AlmanacSection.SLOW : AlmanacSection.THRIVING;
};

export const listCrops = (state) => {
  const season = seasonOf(state);
  return Object.entries(CROPS)
    .map(([cropId, { produce }]) => ({
      label: ITEM_CATALOG[produce].name,
      itemId: produce,
      section: sectionOf(cropId, season),
      detail: describeCropPlan(state, cropId),
    }))
    .sort((a, b) => SECTION_ORDER.indexOf(a.section) - SECTION_ORDER.indexOf(b.section));
};

export const describeToday = ({ calendar, clock, climate }) =>
  `Hoje, ${describeDate(calendar, clock.day)}: ${describeForecast(climate.today)}. O que a terra gosta de plantar em cada época:`;
