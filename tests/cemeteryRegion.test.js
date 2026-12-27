import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isOpenAir } from '../src/domain/climate/shelter.js';
import { findOutdoorLights } from '../src/domain/nightLights.js';
import { POINTS, findPoints } from '../src/domain/points.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { ExitId, REGIONS, RegionId, findExit, resolveArrival, resolveDestination } from '../src/domain/regions.js';
import { Prop } from '../src/domain/props.js';
import { Terrain } from '../src/domain/terrain.js';
import { isStonework } from '../src/mining/art/stoneSheet.js';
import { reachableTiles, tileKey } from './support/reachableTiles.js';

const { CEMETERY, VILLAGE } = RegionId;
const map = regionMapOf(CEMETERY);
const reachable = reachableTiles(map);
const typesOf = ({ props }) => new Set(props.map(({ type }) => type));

test('o cemitério é uma região própria, ligada só à vila, com ida e volta', () => {
  assert.deepEqual(Object.keys(REGIONS[CEMETERY].connections), [ExitId.SOUTH]);
  const way = resolveDestination(VILLAGE, ExitId.NORTH);
  const back = resolveDestination(CEMETERY, ExitId.SOUTH);
  assert.deepEqual([way.regionId, way.exitId], [CEMETERY, ExitId.SOUTH]);
  assert.deepEqual([back.regionId, back.exitId], [VILLAGE, ExitId.NORTH]);
  assert.ok(isOpenAir(CEMETERY));
  assert.ok(REGIONS[CEMETERY].welcome.length > 0);
});

test('quem chega pisa em chão livre, longe da saída, e a volta nunca fica fechada', () => {
  const arrival = resolveArrival(map, ExitId.SOUTH);
  assert.equal(findExit(map, arrival), null);
  assert.ok(reachable.has(tileKey(arrival)));
  map.exits.forEach((exit) => assert.ok(reachable.has(tileKey(exit)), tileKey(exit)));
  const leaks = [...reachable].filter((key) => {
    const [column, row] = key.split(',').map(Number);
    const isBorder = column === 0 || row === 0 || column === map.columns - 1 || row === map.rows - 1;
    return isBorder && !map.exits.some((exit) => tileKey(exit) === key);
  });
  assert.deepEqual(leaks, []);
});

test('o mapa é compacto e tem pedras, caminhos, árvores, flores, bancos e luzes', () => {
  const types = typesOf(map);
  assert.ok(map.columns * map.rows < 64 * 48);
  [
    Prop.OLD_HEADSTONE, Prop.ROUND_HEADSTONE, Prop.NEW_HEADSTONE, Prop.FAMILY_WALL, Prop.STANDING_STONE,
    Prop.STONE_BENCH, Prop.STONE_CHAIR, Prop.FLOWER_BED, Prop.GARDEN_LANTERN, Prop.GATE_POST, Prop.LOW_WALL,
    Prop.IPE_TREE, Prop.TREE, Prop.FLOWERS,
  ].forEach((type) => assert.ok(types.has(type), type));
  const ground = new Set(map.terrain.flat());
  [Terrain.PATH, Terrain.FLAGSTONE, Terrain.GRASS].forEach((terrain) => assert.ok(ground.has(terrain), terrain));
  assert.ok(findOutdoorLights(map).length >= 5);
});

test('todo lugar examinável tem o objeto certo e dá para chegar à frente dele', () => {
  const points = Object.values(POINTS).filter(({ regionId }) => regionId === CEMETERY);
  assert.ok(points.length >= 12);
  points.forEach(({ label, prop, column, row, width }) => {
    assert.ok(map.props.some((other) => other.type === prop && other.column === column && other.row === row), label);
    const front = Array.from({ length: width }, (_, step) => ({ column: column + step, row: row + 1 }));
    assert.ok(front.some((tile) => reachable.has(tileKey(tile))), label);
  });
  assert.ok(findPoints(CEMETERY).filter(({ isRestful }) => isRestful).length >= 2);
});

test('as pedras são pixel art desenhada em código, e ninguém anda por cima delas', () => {
  const stones = map.props.filter(({ type }) => isStonework({ type }));
  assert.ok(new Set(stones.map(({ type }) => type)).size >= 11);
  stones
    .filter(({ type }) => type !== Prop.FLOWER_BED)
    .forEach(({ column, row, type }) => assert.ok(map.solid[row][column], type));
});
