import { Tile } from './tiles.js';

export const NO_TILE = -1;

const SPAWN_SYMBOL = '@';

const groundOnly = (ground) => Object.freeze({ ground, overhead: NO_TILE });

const LEGEND = new Map([
  ['.', groundOnly(Tile.GRASS)],
  [SPAWN_SYMBOL, groundOnly(Tile.GRASS)],
  [',', groundOnly(Tile.FLOWERS)],
  ['p', groundOnly(Tile.PATH)],
  ['s', groundOnly(Tile.SOIL)],
  ['~', groundOnly(Tile.WATER)],
  ['T', groundOnly(Tile.TRUNK)],
  ['F', groundOnly(Tile.FENCE)],
  ['o', groundOnly(Tile.ROCK)],
  ['R', groundOnly(Tile.ROOF)],
  ['W', groundOnly(Tile.WALL)],
  ['D', groundOnly(Tile.DOOR)],
  ['J', groundOnly(Tile.WINDOW)],
  ['Y', groundOnly(Tile.WOODS)],
  ['C', Object.freeze({ ground: Tile.GRASS, overhead: Tile.CANOPY })],
]);

const failure = (error) => ({ ok: false, error });

const findSpawns = (rows) =>
  rows.flatMap((symbols, row) =>
    [...symbols].flatMap((symbol, column) => (symbol === SPAWN_SYMBOL ? [{ column, row }] : [])),
  );

const findError = (rows, spawns) => {
  const columns = rows[0]?.length ?? 0;
  if (columns === 0) return 'O mapa está vazio.';
  if (rows.some((symbols) => symbols.length !== columns)) {
    return 'As linhas do mapa têm larguras diferentes.';
  }
  const unknownSymbol = [...rows.join('')].find((symbol) => !LEGEND.has(symbol));
  if (unknownSymbol !== undefined) return `Símbolo desconhecido no mapa: ${unknownSymbol}`;
  if (spawns.length !== 1) return 'O mapa precisa de exatamente um ponto inicial.';
  return null;
};

const buildLayer = (rows, layer) =>
  rows.map((symbols) => [...symbols].map((symbol) => LEGEND.get(symbol)[layer]));

export const createWorldMap = (rows) => {
  const spawns = findSpawns(rows);
  const error = findError(rows, spawns);
  if (error !== null) return failure(error);

  return {
    ok: true,
    map: {
      columns: rows[0].length,
      rows: rows.length,
      ground: buildLayer(rows, 'ground'),
      overhead: buildLayer(rows, 'overhead'),
      spawn: spawns[0],
    },
  };
};
