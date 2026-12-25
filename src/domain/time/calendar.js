export const Season = Object.freeze({
  SPRING: 'spring',
  SUMMER: 'summer',
  AUTUMN: 'autumn',
  WINTER: 'winter',
});

export const SEASON_DAYS = 28;

const YEAR = Object.freeze([Season.SPRING, Season.SUMMER, Season.AUTUMN, Season.WINTER]);

export const YEAR_DAYS = SEASON_DAYS * YEAR.length;

const SEASON_NAMES = Object.freeze({
  [Season.SPRING]: 'primavera',
  [Season.SUMMER]: 'verão',
  [Season.AUTUMN]: 'outono',
  [Season.WINTER]: 'inverno',
});

export const createCalendar = (firstDay = 1) => ({ firstDay });

export const dateOf = ({ firstDay }, day, seasonDays = SEASON_DAYS) => {
  const elapsedDays = Math.max(0, day - firstDay);
  const seasonCount = Math.floor(elapsedDays / seasonDays);
  return {
    season: YEAR[seasonCount % YEAR.length],
    seasonDay: (elapsedDays % seasonDays) + 1,
    year: Math.floor(seasonCount / YEAR.length) + 1,
  };
};

export const seasonOf = ({ calendar, clock }) => dateOf(calendar, clock.day).season;

export const nameSeason = (season) => SEASON_NAMES[season];

export const inSeason = (season) =>
  `${season === Season.SPRING ? 'na' : 'no'} ${nameSeason(season)}`;

export const theSeason = (season) =>
  `${season === Season.SPRING ? 'a' : 'o'} ${nameSeason(season)}`;

export const listSeasonNames = (seasons) => {
  const names = seasons.map(nameSeason);
  if (names.length < 2) return names.join('');
  return `${names.slice(0, -1).join(', ')} e ${names.at(-1)}`;
};

export const describeDate = (calendar, day) => {
  const { season, seasonDay } = dateOf(calendar, day);
  return `${seasonDay} de ${nameSeason(season)}`;
};
