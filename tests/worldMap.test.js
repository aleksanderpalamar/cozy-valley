import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FARM_ROWS } from '../src/domain/farmRows.js';
import { NPCS } from '../src/domain/npcs.js';
import { Prop } from '../src/domain/props.js';
import { Terrain } from '../src/domain/terrain.js';
import { WORLD_ROWS } from '../src/domain/worldRows.js';
import { createWorldMap } from '../src/domain/worldMap.js';

const reachableTiles = (map) => {
  const visited = new Set();
  const pending = [map.spawn];
  while (pending.length > 0) {
    const { column, row } = pending.pop();
    const key = `${column},${row}`;
    if ((map.solid[row]?.[column] ?? true) || visited.has(key)) continue;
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

test('separa terreno, objetos, colisões e ponto inicial', () => {
  const { ok, map } = createWorldMap(['Tp', '~@']);

  assert.equal(ok, true);
  assert.deepEqual(map, {
    columns: 2,
    rows: 2,
    terrain: [
      [Terrain.GRASS, Terrain.PATH],
      [Terrain.WATER, Terrain.GRASS],
    ],
    props: [{ type: Prop.TREE, column: 0, row: 0 }],
    solid: [
      [true, false],
      [true, false],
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

test('obstáculos bloqueiam; terreno, flores e capim não', () => {
  const { map } = createWorldMap(['~TYFoubkmeHX', '@.;ps,::::::']);

  assert.ok(map.solid[0].every(Boolean));
  assert.ok(!map.solid[1].some(Boolean));
});

test('a fazenda e a vila formam um mundo fechado nas bordas', () => {
  const { ok, map } = createWorldMap(WORLD_ROWS);
  assert.equal(ok, true);

  const onBorder = [...reachableTiles(map)].filter((key) => {
    const [column, row] = key.split(',').map(Number);
    return column === 0 || row === 0 || column === map.columns - 1 || row === map.rows - 1;
  });
  assert.deepEqual(onBorder, []);
});

test('canteiros, caminhos e praça livres são alcançáveis', () => {
  const { map } = createWorldMap(WORLD_ROWS);
  const reachable = reachableTiles(map);
  const targets = map.terrain.flatMap((tiles, row) =>
    tiles.flatMap((terrain, column) =>
      [Terrain.SOIL, Terrain.PATH, Terrain.COBBLE].includes(terrain) && !map.solid[row][column]
        ? [`${column},${row}`]
        : [],
    ),
  );

  assert.ok(targets.length > 0);
  assert.deepEqual(targets.filter((key) => !reachable.has(key)), []);
});

test('os três moradores estão na vila e podem ser alcançados a pé', () => {
  const { map } = createWorldMap(WORLD_ROWS);
  const reachable = reachableTiles(map);
  const villagers = map.props.filter(({ type }) => type in NPCS);

  assert.deepEqual(villagers.map(({ type }) => type).sort(), Object.keys(NPCS).sort());
  villagers.forEach(({ column, row }) => {
    assert.ok(column >= FARM_ROWS[0].length);
    assert.ok(reachable.has(`${column},${row + 1}`));
  });
});
