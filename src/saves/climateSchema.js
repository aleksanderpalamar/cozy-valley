import { MAX_SEED } from '../domain/climate/randomDraw.js';
import { BLOCKS_PER_DAY, Weather } from '../domain/climate/weatherConfig.js';
import { isCount, isDuration, isKnown, isRecord } from './schemaChecks.js';

const isBlock = (block) =>
  isRecord(block) &&
  isKnown(Weather, block.weather) &&
  isDuration(block.intensity) &&
  block.intensity <= 1;

const isDayPlan = (plan) =>
  isRecord(plan) &&
  isCount(plan.day) &&
  Array.isArray(plan.blocks) &&
  plan.blocks.length === BLOCKS_PER_DAY &&
  plan.blocks.every(isBlock);

export const isCalendar = (calendar) =>
  isRecord(calendar) && isCount(calendar.firstDay) && calendar.firstDay >= 1;

export const isClimate = (climate) =>
  isRecord(climate) &&
  isCount(climate.seed) &&
  climate.seed <= MAX_SEED &&
  isDayPlan(climate.today) &&
  isDayPlan(climate.tomorrow);

export const areSeasonsCoherent = ({ clock, calendar, climate }) =>
  calendar.firstDay <= clock.day &&
  climate.today.day === clock.day &&
  climate.tomorrow.day === clock.day + 1;
