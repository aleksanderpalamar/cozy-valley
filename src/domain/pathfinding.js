import { Terrain } from './terrain.js';

const STEPS = Object.freeze([[0, -1], [1, 0], [0, 1], [-1, 0]]);
const TRODDEN = Object.freeze([
  Terrain.PATH,
  Terrain.COBBLE,
  Terrain.FLOOR,
  Terrain.FLAGSTONE,
  Terrain.SAND,
  Terrain.CAVE_FLOOR,
]);
const TRODDEN_COST = 1;
const WILD_COST = 2;
const DETOUR_COST = 6;
const NO_DETOURS = Object.freeze(new Set());

const keyOf = ({ column, row }) => `${column},${row}`;

const costOf = (map, { column, row }, detours) => {
  if (map.solid[row]?.[column] ?? true) return Infinity;
  if (detours.has(keyOf({ column, row }))) return DETOUR_COST;
  return TRODDEN.includes(map.terrain[row][column]) ? TRODDEN_COST : WILD_COST;
};

const traceBack = (visits, goal) => {
  const tiles = [];
  for (let tile = goal; tile; tile = visits.get(keyOf(tile)).from) tiles.unshift(tile);
  return tiles;
};

const isCorner = (tile, index, tiles) => {
  const before = tiles[index - 1];
  const after = tiles[index + 1];
  if (!before || !after) return true;
  return before.column !== after.column && before.row !== after.row;
};

const explore = (map, start, goal, detours) => {
  const visits = new Map([[keyOf(start), { cost: 0, from: null }]]);
  const frontier = [[start]];
  for (let cost = 0; cost < frontier.length; cost += 1) {
    for (const tile of frontier[cost] ?? []) {
      if (visits.get(keyOf(tile)).cost < cost) continue;
      if (keyOf(tile) === keyOf(goal)) return visits;
      STEPS.forEach(([x, y]) => {
        const next = { column: tile.column + x, row: tile.row + y };
        const total = cost + costOf(map, next, detours);
        if (total >= (visits.get(keyOf(next))?.cost ?? Infinity)) return;
        visits.set(keyOf(next), { cost: total, from: tile });
        (frontier[total] ??= []).push(next);
      });
    }
  }
  return null;
};

export const findPath = (map, start, goal, detours = NO_DETOURS) => {
  const visits = explore(map, start, goal, detours);
  return visits && traceBack(visits, goal).filter(isCorner);
};
