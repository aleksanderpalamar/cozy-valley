import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FARM_ROWS } from '../src/domain/farmRows.js';
import { Tile, isSolid } from '../src/domain/tiles.js';
import { NO_TILE, createWorldMap } from '../src/domain/worldMap.js';

const reachableTiles = (map) => {
  const visited = new Set();
  const pending = [map.spawn];
  while (pending.length > 0) {
    const { column, row } = pending.pop();
    const key = `${column},${row}`;
    const tile = map.ground[row]?.[column];
    if (tile === undefined || isSolid(tile) || visited.has(key)) continue;
    visited.add(key);
    pending.push(
      { column: column + 1, row },
      { column: column - 1, row },
      { column, row: row + 1 },
      { column, row: row - 1 },
    );
  }
  return visited;
};

test('converte símbolos em camadas e encontra o ponto inicial', () => {
  const { ok, map } = createWorldMap(['C.', 'T@']);

  assert.equal(ok, true);
  assert.deepEqual(map, {
    columns: 2,
    rows: 2,
    ground: [
      [Tile.GRASS, Tile.GRASS],
      [Tile.TRUNK, Tile.GRASS],
    ],
    overhead: [
      [Tile.CANOPY, NO_TILE],
      [NO_TILE, NO_TILE],
    ],
    spawn: { column: 1, row: 1 },
  });
});

const invalidMaps = [
  ['vazio', []],
  ['com linhas de larguras diferentes', ['@..', '..']],
  ['com símbolo desconhecido', ['@?']],
  ['sem ponto inicial', ['...']],
  ['com mais de um ponto inicial', ['@@']],
];

for (const [description, rows] of invalidMaps) {
  test(`rejeita um mapa ${description}`, () => {
    const result = createWorldMap(rows);

    assert.equal(result.ok, false);
    assert.equal(typeof result.error, 'string');
  });
}

test('água, troncos, cercas, pedras e casa bloqueiam; terreno não', () => {
  const solid = [Tile.WATER, Tile.TRUNK, Tile.FENCE, Tile.ROCK, Tile.ROOF, Tile.WALL, Tile.DOOR, Tile.WINDOW, Tile.WOODS];
  const open = [Tile.GRASS, Tile.FLOWERS, Tile.PATH, Tile.SOIL];

  assert.ok(solid.every(isSolid));
  assert.ok(!open.some(isSolid));
});

test('a fazenda é válida e o jogador não escapa pelas bordas', () => {
  const { ok, map } = createWorldMap(FARM_ROWS);
  assert.equal(ok, true);

  const onBorder = [...reachableTiles(map)].filter((key) => {
    const [column, row] = key.split(',').map(Number);
    return column === 0 || row === 0 || column === map.columns - 1 || row === map.rows - 1;
  });
  assert.deepEqual(onBorder, []);
});

test('todos os canteiros e caminhos da fazenda são alcançáveis', () => {
  const { map } = createWorldMap(FARM_ROWS);
  const reachable = reachableTiles(map);
  const targets = map.ground.flatMap((tiles, row) =>
    tiles.flatMap((tile, column) =>
      tile === Tile.SOIL || tile === Tile.PATH ? [`${column},${row}`] : [],
    ),
  );

  assert.ok(targets.length > 0);
  assert.deepEqual(targets.filter((key) => !reachable.has(key)), []);
});
