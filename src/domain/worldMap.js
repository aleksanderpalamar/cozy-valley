import { EXIT_SYMBOLS, LEGEND, SPAWN_SYMBOL } from './mapLegend.js';

const mapCells = (rows, project) =>
  rows.map((symbols, row) => [...symbols].map((symbol, column) => project(symbol, column, row)));

const findSpawns = (rows) =>
  mapCells(rows, (symbol, column, row) => ({ symbol, column, row }))
    .flat()
    .filter(({ symbol }) => symbol === SPAWN_SYMBOL)
    .map(({ column, row }) => ({ column, row }));

const findProps = (rows, legend) =>
  mapCells(rows, (symbol, column, row) => ({ type: legend.get(symbol).prop, column, row }))
    .flat()
    .filter(({ type }) => type !== null);

const findExits = (rows) =>
  mapCells(rows, (symbol, column, row) => ({ exitId: EXIT_SYMBOLS.get(symbol), column, row }))
    .flat()
    .filter(({ exitId }) => exitId !== undefined);

const findError = (rows, spawns, legend) => {
  const columns = rows[0]?.length ?? 0;
  if (columns === 0) return 'O mapa está vazio.';
  if (rows.some((symbols) => symbols.length !== columns)) {
    return 'As linhas do mapa têm larguras diferentes.';
  }
  const unknownSymbol = [...rows.join('')].find((symbol) => !legend.has(symbol));
  if (unknownSymbol !== undefined) return `Símbolo desconhecido no mapa: ${unknownSymbol}`;
  if (spawns.length !== 1) return 'O mapa precisa de exatamente um ponto inicial.';
  return null;
};

export const createWorldMap = (rows, legend = LEGEND) => {
  const spawns = findSpawns(rows);
  const error = findError(rows, spawns, legend);
  if (error !== null) return { ok: false, error };

  return {
    ok: true,
    map: {
      columns: rows[0].length,
      rows: rows.length,
      terrain: mapCells(rows, (symbol) => legend.get(symbol).terrain),
      props: findProps(rows, legend),
      solid: mapCells(rows, (symbol) => legend.get(symbol).solid),
      exits: findExits(rows),
      spawn: spawns[0],
    },
  };
};
