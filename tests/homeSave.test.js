import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { expandHome } from '../src/domain/home/expansion.js';
import { FurnitureKind } from '../src/domain/home/furnitureKinds.js';
import { SAVE_MIGRATIONS } from '../src/saves/saveMigrations.js';
import { captureSaveData, restoreGameState } from '../src/saves/saveData.js';
import { findSaveIssues } from '../src/saves/saveSchema.js';
import { put, readyToExpand, withBag, withHome } from './support/homeScenario.js';

const saved = (state) => JSON.parse(JSON.stringify(captureSaveData(state)));

test('uma partida antiga ganha a casa do avô como ela era, no mesmo lugar do quarto', () => {
  const { home, ...old } = saved(createGameState());
  const location = { regionId: 'home', column: 12, row: 17, facing: 'up' };
  const migrated = SAVE_MIGRATIONS[28]({ ...old, location });
  assert.deepEqual(migrated.home, home);
  assert.deepEqual(migrated.location, { ...location, column: 17 });
  assert.deepEqual(migrated.homeChest, old.homeChest);
  assert.deepEqual(findSaveIssues(migrated), []);
  const outside = { regionId: 'farm', column: 12, row: 17, facing: 'up' };
  assert.deepEqual(SAVE_MIGRATIONS[28]({ ...old, location: outside }).location, outside);
});

test('casa, móveis, giro e conteúdo voltam iguais depois de salvar, em todos os tamanhos', () => {
  const furnished = put(withBag([[FurnitureKind.CHEST, 1]]), FurnitureKind.CHEST, 24, 11).state;
  [0, 1, 2].forEach((level) => {
    const state = withHome(furnished, { level });
    const data = saved(state);
    assert.deepEqual(findSaveIssues(data), []);
    assert.deepEqual(restoreGameState(data).home, saved(state).home);
  });
  assert.deepEqual(findSaveIssues(saved(expandHome(readyToExpand(0)).state)), []);
});

test('o save recusa casa impossível', () => {
  const data = saved(createGameState());
  const issuesWith = (change) => findSaveIssues({ ...data, home: { ...data.home, ...change } });
  const [first, ...others] = data.home.furniture;
  const extra = (changes) => [...data.home.furniture, { furnitureId: 'f1', kind: 'chair', column: 22, row: 16, facing: 'left', storage: [], ...changes }];
  assert.deepEqual(issuesWith({ lastId: 1, furniture: extra({}) }), []);
  [
    { level: 3 },
    { level: '0' },
    { furniture: others },
    { furniture: [first, first, ...others] },
    { furniture: extra({}) },
    { lastId: 1, furniture: extra({ kind: 'stove' }) },
    { lastId: 1, furniture: extra({ column: 18 }) },
    { lastId: 1, furniture: extra({ facing: 'sideways' }) },
    { lastId: 1, furniture: extra({ storage: [null] }) },
    { lastId: 1, furniture: extra({ kind: 'toString' }) },
  ].forEach((change) => assert.deepEqual(issuesWith(change), ['home'], JSON.stringify(change).slice(-120)));
});
