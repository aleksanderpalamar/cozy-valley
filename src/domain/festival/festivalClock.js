import { YEAR_DAYS, dateOf } from '../time/calendar.js';
import { atTime } from '../time/timeConfig.js';
import { FestivalPhase } from './festivalIds.js';
import { FESTIVALS } from './festivals.js';

const NOTICE_DAYS = 4;
const AFTERGLOW_DAYS = 3;
const PREPARATION_STARTS_AT = atTime(13);

const phaseOnDay = ({ opensAt, closesAt }, minutes) => {
  if (minutes < opensAt) return FestivalPhase.PREPARING;
  return minutes < closesAt ? FestivalPhase.OPEN : FestivalPhase.AFTERGLOW;
};

const phaseOf = (festival, daysLeft, minutes) => {
  if (daysLeft > NOTICE_DAYS || daysLeft < -AFTERGLOW_DAYS) return FestivalPhase.DISTANT;
  if (daysLeft === 0) return phaseOnDay(festival, minutes);
  if (daysLeft < 0) return FestivalPhase.AFTERGLOW;
  const isEve = daysLeft === 1 && minutes >= PREPARATION_STARTS_AT;
  return isEve ? FestivalPhase.PREPARING : FestivalPhase.NEAR;
};

const findBySeason = (season) =>
  Object.keys(FESTIVALS).find((festivalId) => FESTIVALS[festivalId].season === season);

export const currentFestival = ({ calendar, clock }) => {
  const { season, seasonDay, year } = dateOf(calendar, clock.day);
  const festivalId = findBySeason(season);
  const daysLeft = FESTIVALS[festivalId].seasonDay - seasonDay;
  const phase = phaseOf(FESTIVALS[festivalId], daysLeft, clock.minutes);
  return phase === FestivalPhase.DISTANT ? null : { festivalId, phase, year, daysLeft };
};

export const openFestival = (state) => {
  const current = currentFestival(state);
  return current?.phase === FestivalPhase.OPEN ? current : null;
};

const findOn = (calendar, day) => {
  const { season, seasonDay } = dateOf(calendar, day);
  const festivalId = findBySeason(season);
  return FESTIVALS[festivalId].seasonDay === seasonDay ? festivalId : null;
};

export const nextFestival = ({ calendar, clock }) => {
  const isOver = (festivalId, daysLeft) =>
    daysLeft === 0 && clock.minutes >= FESTIVALS[festivalId].closesAt;
  for (let daysLeft = 0; daysLeft <= YEAR_DAYS; daysLeft += 1) {
    const festivalId = findOn(calendar, clock.day + daysLeft);
    if (festivalId !== null && !isOver(festivalId, daysLeft)) return { festivalId, daysLeft };
  }
  return null;
};
