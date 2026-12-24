import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FarmAction, applyItem } from '../src/domain/farmActions.js';
import { createGameState } from '../src/domain/gameState.js';
import { createInventory } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { resolveLand } from '../src/domain/land.js';
import { createArableCheck } from '../src/domain/property.js';
import { RegionId, createRegionMap } from '../src/domain/regions.js';

const { FARM, ROAD } = RegionId;
const { map } = createRegionMap(FARM);
const tree = { column: 18, row: 13 };

test('a enxada também abre canteiros na grama livre da propriedade', () => {
  const isArable = createArableCheck(FARM, map);
  assert.equal(isArable({ column: 16, row: 12 }), true);
  assert.equal(isArable({ column: 23, row: 7 }), true);
});

test('caminhos, água, objetos, bordas e outras regiões não viram canteiro', () => {
  const isArable = createArableCheck(FARM, map);
  const refused = [
    { column: 11, row: 12 },
    { column: 12, row: 23 },
    tree,
    { column: 1, row: 1 },
    { column: 99, row: 99 },
  ];
  refused.forEach((tile) => assert.equal(isArable(tile), false, JSON.stringify(tile)));
  const road = createRegionMap(ROAD).map;
  assert.equal(createArableCheck(ROAD, road)({ column: 20, row: 11 }), false);
});

test('derrubada a árvore, o lugar dela vira terra de cultivo', () => {
  const state = { ...createGameState(), land: { cleared: { 'farm:18,13': null } } };
  assert.equal(createArableCheck(FARM, resolveLand(map, FARM, state))(tree), true);
});

test('o canteiro aberto tira as flores do lugar', () => {
  const flower = map.props.find(({ type, row }) => type === 'flowers' && row === 14);
  const key = `${flower.column},${flower.row}`;
  const state = { ...createGameState(), plots: new Map([[key, { moistureMs: 0, crop: null }]]) };
  const props = resolveLand(map, FARM, state).props;
  assert.equal(props.some(({ column, row }) => `${column},${row}` === key), false);
});

test('a picareta desfaz um canteiro vazio, nunca um plantado', () => {
  const target = { column: 1, row: 1 };
  const apply = (plot) =>
    applyItem({
      plots: new Map([['1,1', plot]]),
      inventory: createInventory(1),
      itemId: ItemId.PICKAXE,
      target,
      isTillable: () => true,
    });
  const leveled = apply({ moistureMs: 0, crop: null });
  assert.equal(leveled.action, FarmAction.LEVEL);
  assert.equal(leveled.plots.size, 0);
  assert.equal(apply({ moistureMs: 0, crop: { cropId: 'turnip', growthMs: 0 } }).ok, false);
});
