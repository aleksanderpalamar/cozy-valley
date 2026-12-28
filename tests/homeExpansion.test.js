import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FailureReason } from '../src/domain/failureReason.js';
import { expandHome, planExpansion } from '../src/domain/home/expansion.js';
import { FurnitureKind } from '../src/domain/home/furnitureKinds.js';
import { homeMapOf } from '../src/domain/home/homeMap.js';
import { RESIDENCES } from '../src/domain/home/residences.js';
import { countItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { capacityOf, weighSlots } from '../src/domain/load.js';
import { StructureKind } from '../src/domain/structures.js';
import { shedAt, withBuildings } from './support/homesteadScenario.js';
import { put, readyToExpand, withHome } from './support/homeScenario.js';

const reasonOf = (state) => planExpansion(state).check.reason;

test('ampliar cobra tudo de uma vez e só muda o tamanho da casa', () => {
  [0, 1].forEach((level) => {
    const before = readyToExpand(level);
    const { ok, state } = expandHome(before);
    assert.equal(ok, true);
    assert.equal(state.home.level, level + 1);
    assert.equal(state.home.furniture, before.home.furniture);
    assert.equal(state.homeChest, before.homeChest);
    assert.equal(state.economy.balance, 0);
    RESIDENCES[level + 1].cost.materials.forEach(({ itemId }) =>
      assert.equal(countItem(state.inventory, itemId), 0),
    );
    assert.equal(before.home.level, level);
  });
});

test('o material de cada ampliação cabe em uma mochila', () => {
  [0, 1].forEach((level) => {
    const state = readyToExpand(level);
    assert.ok(weighSlots(state.inventory) <= capacityOf(state));
  });
});

test('se falta qualquer coisa, nada é gasto e o motivo aparece', () => {
  const ready = readyToExpand(0);
  const without = (itemId) => ({
    ...ready,
    inventory: ready.inventory.map((slot) => (slot?.itemId === itemId ? null : slot)),
  });
  assert.equal(expandHome(without(ItemId.HAMMER)).reason, FailureReason.NEEDS_HAMMER);
  assert.equal(expandHome(without(ItemId.NAILS)).reason, FailureReason.MISSING_INGREDIENTS);
  assert.equal(expandHome({ ...ready, economy: { ...ready.economy, balance: 1 } }).reason, FailureReason.NOT_ENOUGH_COINS);
  assert.equal(expandHome({ ...ready, library: { ...ready.library, lessons: [] } }).reason, FailureReason.NEEDS_LESSON);
  assert.equal(expandHome({ ...ready, stamina: 0 }).reason, FailureReason.TOO_TIRED);
  assert.equal(expandHome(readyToExpand(0), [{ column: 7, row: 9 }]).reason, FailureReason.LAND_TAKEN);
  assert.equal(reasonOf(withHome(ready, { level: 2 })), FailureReason.HOUSE_COMPLETE);
});

test('terreno ocupado mostra cada obstáculo, sem derrubar nada', () => {
  const shed = { ...readyToExpand(0), ...withBuildings([shedAt(3, 8)]) };
  const { obstacles, check } = planExpansion(shed);
  assert.equal(check.reason, FailureReason.LAND_TAKEN);
  assert.ok(obstacles.some(({ column, row }) => column === 6 && row === 8));
  const planted = { ...readyToExpand(0), plots: new Map([['7,9', { moistureMs: 0, crop: null }]]) };
  assert.deepEqual(planExpansion(planted).obstacles, [{ column: 7, row: 9, reason: FailureReason.ON_CROP }]);
  const wild = { ...readyToExpand(1), land: { cleared: {} } };
  assert.equal(planExpansion(wild).check.reason, FailureReason.LAND_TAKEN);
});

test('a ampliação não fecha quem está em um cercado encostado na casa', () => {
  const posts = [5, 6, 7, 8, 9, 10].map((row) => [3, row]);
  const rails = [4, 5].flatMap((column) => [[column, 5], [column, 10]]);
  const fences = [...posts, ...rails].map(([column, row], index) => ({
    buildingId: `cerca-${index}`,
    kind: StructureKind.FENCE,
    column,
    row,
  }));
  const state = { ...readyToExpand(0), ...withBuildings(fences) };
  const inside = [{ column: 5, row: 7 }];
  assert.equal(expandHome(state, inside).reason, FailureReason.CLOSES_PATH);
  assert.equal(planExpansion(state, inside).check.reason, FailureReason.CLOSES_PATH);
  assert.equal(expandHome(state, [{ column: 5, row: 12 }]).ok, true);
  assert.equal(expandHome(state).ok, true);
});

test('móvel no lugar da passagem nova precisa sair antes', () => {
  const state = readyToExpand(1);
  const holding = { ...state, inventory: [{ itemId: FurnitureKind.STOOL, quantity: 1 }, ...state.inventory.slice(0, -1)] };
  const blocked = put(holding, FurnitureKind.STOOL, 10, 15).state;
  const { check, misplaced } = planExpansion(blocked);
  assert.equal(check.reason, FailureReason.FURNITURE_IN_THE_WAY);
  assert.deepEqual(misplaced.map(({ furnitureId }) => furnitureId), ['f1']);
});

test('o quarto novo é outro cômodo: há parede, e a passagem fica livre', () => {
  const { solid } = homeMapOf({ ...readyToExpand(1).home, level: 2 });
  assert.equal(solid[13][9], true);
  assert.equal(solid[15][9], false);
  assert.equal(solid[16][9], false);
});
