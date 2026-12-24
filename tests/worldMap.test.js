import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ExitId } from '../src/domain/exits.js';
import { Prop } from '../src/domain/props.js';
import { Terrain } from '../src/domain/terrain.js';
import { createWorldMap } from '../src/domain/worldMap.js';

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
    exits: [],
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

test('reconhece as saídas a oeste e a leste', () => {
  const { map } = createWorldMap(['<@>']);

  assert.deepEqual(map.exits, [
    { exitId: ExitId.WEST, column: 0, row: 0 },
    { exitId: ExitId.EAST, column: 2, row: 0 },
  ]);
  assert.deepEqual(map.solid, [[false, false, false]]);
});
