import { FestivalPhase } from '../domain/festival/festivalIds.js';
import { currentFestival, nextFestival } from '../domain/festival/festivalClock.js';
import { FESTIVALS } from '../domain/festival/festivals.js';
import { isSheltered } from '../domain/festival/festivalVenue.js';
import { HOUR_MINUTES } from '../domain/time/timeConfig.js';

const toHour = (minutes) => `${Math.floor(minutes / HOUR_MINUTES)}h`;

const describeHours = ({ opensAt, closesAt }) => `das ${toHour(opensAt)} às ${toHour(closesAt)}`;

const describePlace = (state, current) =>
  isSheltered(state, current)
    ? 'na cantina, por causa da chuva'
    : FESTIVALS[current.festivalId].place;

const nameDay = (daysLeft) => {
  if (daysLeft === 0) return 'hoje';
  return daysLeft === 1 ? 'amanhã' : `daqui a ${daysLeft} dias`;
};

const describeUpcoming = (state, current) => {
  const festival = FESTIVALS[current.festivalId];
  return `${festival.name}: ${nameDay(current.daysLeft)}, ${describeHours(festival)}, ${describePlace(state, current)}. Vai quem quiser, na hora que der.`;
};

const describeNext = (state) => {
  const next = nextFestival(state);
  return next === null ? '' : `Próxima festa: ${FESTIVALS[next.festivalId].name}, ${nameDay(next.daysLeft)}.`;
};

export const describeFestivalNews = (state) => {
  const current = currentFestival(state);
  switch (current?.phase) {
    case FestivalPhase.OPEN:
      return `Hoje tem ${FESTIVALS[current.festivalId].name}, até as ${toHour(FESTIVALS[current.festivalId].closesAt)}, ${describePlace(state, current)}.`;
    case FestivalPhase.NEAR:
    case FestivalPhase.PREPARING:
      return describeUpcoming(state, current);
    default:
      return describeNext(state);
  }
};
