import { FESTIVALS } from '../../src/domain/festival/festivals.js';
import { createGameState } from '../../src/domain/gameState.js';
import { YEAR_DAYS, SEASON_DAYS, Season } from '../../src/domain/time/calendar.js';
import { tileKey } from '../../src/domain/tiles.js';
import { atTime } from '../../src/domain/time/timeConfig.js';

const NEIGHBORS = [[0, 1], [0, -1], [1, 0], [-1, 0]];
const SEASONS = Object.values(Season);

const planOf = (day, weather) => ({
  day,
  blocks: Array.from({ length: 3 }, () => ({ weather, intensity: 0.6 })),
});

export const withForecast = (state, weather) => ({
  ...state,
  climate: {
    ...state.climate,
    today: planOf(state.clock.day, weather),
    tomorrow: planOf(state.clock.day + 1, weather),
  },
});

export const festivalDay = (festivalId, { offset = 0, hour = 12, year = 1 } = {}) => {
  const state = createGameState();
  const { season, seasonDay } = FESTIVALS[festivalId];
  const day =
    state.calendar.firstDay +
    (year - 1) * YEAR_DAYS +
    SEASONS.indexOf(season) * SEASON_DAYS +
    seasonDay -
    1 +
    offset;
  return withForecast({ ...state, clock: { day, minutes: atTime(hour) } }, 'sunny');
};

export const floodTiles = (solid, { column, row }) => {
  const start = { column: Math.floor(column), row: Math.floor(row) };
  const found = new Set([tileKey(start)]);
  const pending = [start];
  for (const tile of pending) {
    NEIGHBORS.map(([x, y]) => ({ column: tile.column + x, row: tile.row + y }))
      .filter((next) => solid[next.row]?.[next.column] === false && !found.has(tileKey(next)))
      .forEach((next) => {
        found.add(tileKey(next));
        pending.push(next);
      });
  }
  return found;
};
