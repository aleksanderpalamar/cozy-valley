import { FURNITURE, Layer, footprintOf } from '../domain/home/furniture.js';
import { homeShellOf } from '../domain/home/homeMap.js';
import { HOUSE, RESIDENCES, listAnnexes } from '../domain/home/residences.js';
import { TILE_SIZE, Terrain } from '../domain/terrain.js';

const CELL = 7;
const HOUSE_FRAME = 'house-0';
const FACADE_TOP = 8 * TILE_SIZE;
const FACADE_MARGIN = 8;
const PlanInk = Object.freeze({
  WALL: '#83543f',
  FLOOR: '#e2b57a',
  FRESH: '#a9d47f',
  LINE: '#cf9d62',
  FURNITURE: '#a9744a',

});
const PLAN_TERRAINS = Object.freeze([Terrain.FLOOR, Terrain.WALL_BASE, Terrain.WALL_TOP]);

const isFloor = (shell, column, row) => shell.terrain[row]?.[column] === Terrain.FLOOR;

const listCells = ({ terrain }) =>
  terrain.flatMap((cells, row) => {
    const isDrawn = (cell) => PLAN_TERRAINS.includes(cell);
    const [first, last] = [cells.findIndex(isDrawn), cells.findLastIndex(isDrawn)];
    return cells.flatMap((cell, column) =>
      first >= 0 && column >= first && column <= last ? [{ column, row, cell }] : [],
    );
  });

export const describePlan = (home, level) => {
  const shell = homeShellOf({ ...home, level });
  const before = homeShellOf(home);
  const cells = listCells(shell);
  const left = Math.min(...listCells(homeShellOf({ level: RESIDENCES.length - 1 })).map(({ column }) => column));
  const top = Math.min(...cells.map(({ row }) => row));
  const right = Math.max(...cells.map(({ column }) => column));
  const bottom = Math.max(...cells.map(({ row }) => row));
  const inkOf = ({ column, row, cell }) => {
    if (cell !== Terrain.FLOOR) return PlanInk.WALL;
    return isFloor(before, column, row) ? PlanInk.FLOOR : PlanInk.FRESH;
  };
  return {
    columns: right - left + 1,
    rows: bottom - top + 1,
    cells: cells.map((place) => ({ column: place.column - left, row: place.row - top, ink: inkOf(place) })),
    pieces: home.furniture
      .filter(({ kind }) => FURNITURE[kind].layer === Layer.FLOOR)
      .flatMap(footprintOf)
      .map(({ column, row }) => ({ column: column - left, row: row - top })),
  };
};

export const createPlanPicture = (home, level) => {
  const { columns, rows, cells, pieces } = describePlan(home, level);
  return {
    label: level === home.level ? 'Planta de hoje' : 'Planta depois da obra',
    width: columns * CELL,
    height: rows * CELL,
    paint(context) {
      cells.forEach(({ column, row, ink }) => {
        context.fillStyle = PlanInk.LINE;
        context.fillRect(column * CELL, row * CELL, CELL, CELL);
        context.fillStyle = ink;
        context.fillRect(column * CELL, row * CELL, CELL - 1, CELL - 1);
      });
      context.fillStyle = PlanInk.FURNITURE;
      pieces.forEach(({ column, row }) => context.fillRect(column * CELL + 1, row * CELL + 1, CELL - 3, CELL - 3));
    },
  };
};

const leftmostColumn = Math.min(...RESIDENCES.flatMap(({ annex }) => (annex === null ? [] : [annex.column])));

const listFronts = (home) => [
  ...listAnnexes(home).map(({ prop, column }) => ({ sheet: 'annexes', frame: `${prop}-0`, column })),
  { sheet: 'props', frame: HOUSE_FRAME, column: HOUSE.column },
];

export const createFacadePicture = (textures, attire, home, level) => ({
  label: level === home.level ? 'Fachada de hoje' : 'Fachada depois da obra',
  width: (HOUSE.column + HOUSE.width - leftmostColumn) * TILE_SIZE + 2 * FACADE_MARGIN,
  height: FACADE_TOP,
  paint(context) {
    listFronts({ level }).forEach(({ sheet, frame, column }) => {
      const { source, cutX, cutY, cutWidth, cutHeight } = textures.getFrame(attire[sheet], frame);
      const x = (column - leftmostColumn) * TILE_SIZE + FACADE_MARGIN;
      context.drawImage(source.image, cutX, cutY, cutWidth, cutHeight, x, FACADE_TOP - cutHeight, cutWidth, cutHeight);
    });
  },
});
