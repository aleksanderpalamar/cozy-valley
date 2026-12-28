import { describeForecast } from '../domain/climate/forecast.js';
import { describeFestivalNews } from '../festival/festivalNews.js';
import { SEASON_DAYS, dateOf, describeDate, nameSeason, theSeason } from '../domain/time/calendar.js';

const describeTurn = ({ calendar, clock }) => {
  const { seasonDay } = dateOf(calendar, clock.day);
  const daysLeft = SEASON_DAYS - seasonDay + 1;
  const { season } = dateOf(calendar, clock.day + daysLeft);
  return daysLeft === 1
    ? `Amanhã já é ${nameSeason(season)}. Tudo o que está plantado continua no lugar.`
    : `Faltam ${daysLeft} dias para ${theSeason(season)}, sem pressa.`;
};

export const describeNoticeBoard = (state) => {
  const { calendar, clock, climate } = state;
  return [
    `Hoje, ${describeDate(calendar, clock.day)}: ${describeForecast(climate.today)}.`,
    `Amanhã, ${describeDate(calendar, clock.day + 1)}: ${describeForecast(climate.tomorrow)}.`,
    describeFestivalNews(state),
    describeTurn(state),
  ].join(' ');
};
