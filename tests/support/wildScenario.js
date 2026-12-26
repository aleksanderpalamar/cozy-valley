import { workLand } from '../../src/domain/farmActions.js';
import { createGameState } from '../../src/domain/gameState.js';
import { strikeNode } from '../../src/domain/harvesting.js';
import { resolveLand } from '../../src/domain/land.js';
import { createArableCheck } from '../../src/domain/property.js';
import { RegionId } from '../../src/domain/regions.js';
import { regionMapOf } from '../../src/domain/regionMaps.js';
import { isSameTile } from '../../src/domain/tiles.js';
import { SEASON_DAYS, Season } from '../../src/domain/time/calendar.js';
import { arriveAt, passTime } from '../../src/domain/time/passTime.js';
import { GAME_HOUR } from '../../src/domain/time/timeConfig.js';

const FARM = RegionId.FARM;
export const FIELD = Object.freeze({ column: 16, row: 12 });
const SEASONS = Object.values(Season);

export const farm = regionMapOf(FARM);
export const landOf = (state) => resolveLand(farm, FARM, state);
export const passDays = (state, days) => passTime(state, days * 24 * GAME_HOUR);

export const useItem = (state, itemId, target) => {
  const isTillable = createArableCheck(FARM, landOf(state));
  const selectedSlot = state.inventory.findIndex((slot) => slot?.itemId === itemId);
  return workLand(state, { itemId, selectedSlot, target, isTillable });
};

export const strike = (state, itemId, target, strikes = 0) =>
  strikeNode(state, { regionId: FARM, map: landOf(state), target, itemId, strikes });

export const weedAt = (state, tile) =>
  landOf(state).props.find((prop) => prop.type.startsWith('weed-') && isSameTile(prop, tile))?.type ?? null;

export const startIn = (season) => {
  const state = createGameState();
  const day = 1 + SEASONS.indexOf(season) * SEASON_DAYS;
  return arriveAt(state, { ...state.clock, day });
};
