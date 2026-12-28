import { RegionId } from '../regionIds.js';
import { TILE_SIZE } from '../terrain.js';
import { tileKey } from '../tiles.js';
import { hasJoined, listKeepsakes } from './editions.js';
import { currentFestival } from './festivalClock.js';
import { FestivalId, FestivalPhase } from './festivalIds.js';
import { FESTIVALS } from './festivals.js';
import { isSheltered } from './festivalVenue.js';
import { Stage, flat, listCoveredTiles } from './layouts/pieces.js';
import { INDOORS, OUTDOORS } from './layouts/venues.js';

const { PREPARING, OPEN } = FestivalPhase;
const NOTHING = Object.freeze([]);

const KEEPSAKE_SPOTS = Object.freeze({
  [FestivalId.FIRST_FLOWERS]: Object.freeze([12, 10]),
  [FestivalId.SUN_ARRIVAL]: Object.freeze([13, 10]),
  [FestivalId.HARVEST]: Object.freeze([18, 10]),
  [FestivalId.LIGHTS]: Object.freeze([22, 10]),
});

const layoutOf = (state, current, regionId) =>
  (isSheltered(state, current) ? INDOORS : OUTDOORS)[current.festivalId][regionId] ?? NOTHING;

const listDecor = (state, regionId) => {
  const current = currentFestival(state);
  if (current === null || ![PREPARING, OPEN].includes(current.phase)) return NOTHING;
  const layout = layoutOf(state, current, regionId);
  return current.phase === OPEN ? layout : layout.filter(({ stage }) => stage === Stage.EARLY);
};

const listHomeKeepsakes = (state) =>
  listKeepsakes(state).map((festivalId) =>
    flat(FESTIVALS[festivalId].keepsake, ...KEEPSAKE_SPOTS[festivalId]),
  );

export const listFestivePieces = (state, regionId) =>
  regionId === RegionId.HOME ? listHomeKeepsakes(state) : listDecor(state, regionId);

const dress = (state, { after, station, ...piece }) =>
  after !== null && hasJoined(state, station) ? { ...piece, type: after } : piece;

export const dressRegion = (land, regionId, state) => {
  const pieces = listFestivePieces(state, regionId);
  if (pieces.length === 0) return land;
  const blocked = new Set(
    pieces.filter(({ isSolid }) => isSolid).flatMap(listCoveredTiles).map(tileKey),
  );
  return {
    ...land,
    solid: land.solid.map((cells, row) =>
      cells.map((isSolid, column) => isSolid || blocked.has(tileKey({ column, row }))),
    ),
    props: [
      ...land.props,
      ...pieces.map((piece) => dress(state, piece)).map(({ type, column, row }) => ({ type, column, row })),
    ],
  };
};

export const listStations = (state, regionId) => {
  if (currentFestival(state)?.phase !== OPEN) return NOTHING;
  return listDecor(state, regionId)
    .filter(({ station }) => station !== null)
    .map(({ station, column, row, width }) => ({
      stationId: station,
      x: (column + width / 2) * TILE_SIZE,
      y: (row + 1) * TILE_SIZE,
      area: {
        left: column * TILE_SIZE,
        right: (column + width) * TILE_SIZE,
        top: row * TILE_SIZE,
        bottom: (row + 1) * TILE_SIZE,
      },
    }));
};
