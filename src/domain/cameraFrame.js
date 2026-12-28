import { TILE_SIZE, Terrain } from './terrain.js';

const ROOM_MARGIN = TILE_SIZE;
const HUD_MARGIN = 3 * TILE_SIZE;

const isVisible = (terrain) => terrain !== Terrain.VOID;

const wholeMap = ({ terrain }) => ({
  x: 0,
  y: 0,
  width: terrain[0].length * TILE_SIZE,
  height: terrain.length * TILE_SIZE,
});

export const findRoomArea = (map) => {
  const { terrain } = map;
  if (terrain.flat().every(isVisible)) return wholeMap(map);

  const rows = terrain.flatMap((tiles, row) => (tiles.some(isVisible) ? [row] : []));
  const columns = terrain[rows[0]].flatMap((tile, column) => (isVisible(tile) ? [column] : []));
  return {
    x: columns[0] * TILE_SIZE - ROOM_MARGIN,
    y: rows[0] * TILE_SIZE - ROOM_MARGIN,
    width: (columns.at(-1) - columns[0] + 1) * TILE_SIZE + 2 * ROOM_MARGIN,
    height: rows.length * TILE_SIZE + ROOM_MARGIN + HUD_MARGIN,
  };
};

const fitAxis = (start, length, viewLength) =>
  length >= viewLength
    ? { start, length }
    : { start: start + (length - viewLength) / 2, length: viewLength };

export const resolveCameraFrame = (area, view) => {
  const horizontal = fitAxis(area.x, area.width, view.width);
  const vertical = fitAxis(area.y, area.height, view.height);
  return {
    x: horizontal.start,
    y: vertical.start,
    width: horizontal.length,
    height: vertical.length,
  };
};
