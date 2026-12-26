import assert from 'node:assert/strict';
import { test } from 'node:test';
import { listStructures } from '../src/bag/bagPages.js';
import { createHammerUse } from '../src/building/hammerUse.js';
import { build, checkCosts, moveBuilding } from '../src/domain/construction.js';
import { craft } from '../src/domain/crafting.js';
import { createTool, issueTools, maxDurabilityOf } from '../src/domain/durability.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { createGameState } from '../src/domain/gameState.js';
import { addItems, countItem, createInventory } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { PROPERTY_ID } from '../src/domain/property.js';
import { RegionId } from '../src/domain/regions.js';
import { StructureKind } from '../src/domain/structures.js';
import { WearEvent } from '../src/domain/toolUse.js';
import { createGameStore } from '../src/gameStore.js';
import { captureSaveData } from '../src/saves/saveData.js';
import { isValidSaveData } from '../src/saves/saveSchema.js';
import { farmMap, shedAt, withBuildings } from './support/homesteadScenario.js';
import { withPracticalLessons } from './support/learned.js';

const { HAMMER, PLANK } = ItemId;
const FAR_AWAY = [{ column: 40, row: 17 }];
const fenceAt = (column) => ({
  map: farmMap,
  kind: StructureKind.FENCE,
  column,
  row: 28,
  playerTiles: FAR_AWAY,
});
const hammer = (durability = maxDurabilityOf(HAMMER)) => ({ ...createTool(HAMMER), durability });
const withSlots = (slots, changes = {}) => {
  const state = withPracticalLessons(createGameState());
  return { ...state, ...issueTools(createInventory(24, slots), 0), ...changes };
};
const planks = (quantity) => ({ itemId: PLANK, quantity });

test('sem martelo não se constrói, mesmo com todo o material', () => {
  const state = withSlots([planks(5)]);
  assert.equal(checkCosts(state, StructureKind.FENCE).reason, FailureReason.NEEDS_HAMMER);
  assert.equal(build(state, fenceAt(24)).reason, FailureReason.NEEDS_HAMMER);
});

test('cada construção gasta um uso do martelo, que não é consumido como material', () => {
  const state = withSlots([planks(5), hammer()]);
  const result = build(state, fenceAt(24));
  assert.equal(result.ok, true);
  assert.equal(countItem(result.state.inventory, PLANK), 4);
  assert.equal(result.state.inventory[1].durability, maxDurabilityOf(HAMMER) - 1);
  assert.equal(result.state.inventory[1].toolId, state.inventory[1].toolId);
  assert.equal(isValidSaveData(JSON.parse(JSON.stringify(captureSaveData(result.state)))), true);
});

test('lugar inválido não gasta o martelo nem o material', () => {
  const state = withSlots([planks(5), hammer()]);
  assert.equal(build(state, { ...fenceAt(12), row: 23 }).ok, false);
  assert.equal(state.inventory[1].durability, maxDurabilityOf(HAMMER));
});

test('com dois martelos, gasta o que está na mão; senão, o primeiro da mochila', () => {
  const state = withSlots([planks(5), hammer(40), hammer(70)]);
  const wornIn = (selectedSlot) =>
    build({ ...state, selectedSlot }, fenceAt(24))
      .state.inventory.slice(1, 3)
      .map(({ durability }) => durability);
  assert.deepEqual(wornIn(2), [40, 69]);
  assert.deepEqual(wornIn(0), [39, 70]);
});

test('no último uso a construção fica pronta e o martelo quebra', () => {
  const { state, wear, building } = build(withSlots([planks(5), hammer(1)]), fenceAt(24));
  assert.equal(wear.event, WearEvent.BROKEN);
  assert.equal(countItem(state.inventory, HAMMER), 0);
  assert.equal(state.homestead.buildings[0].buildingId, building.buildingId);
  assert.equal(build(state, fenceAt(26)).reason, FailureReason.NEEDS_HAMMER);
});

test('mudar uma construção de lugar não pede nem gasta martelo', () => {
  const state = withSlots([], withBuildings([shedAt(30, 26)]));
  const spot = { map: farmMap, buildingId: 'b1', column: 22, row: 26, playerTiles: FAR_AWAY };
  assert.equal(moveBuilding(state, spot).ok, true);
});

test('o martelo sai de material colhido à mão', () => {
  const state = withSlots([]);
  const { inventory } = addItems(state.inventory, [
    { itemId: ItemId.STICK, quantity: 2 },
    { itemId: ItemId.STONE, quantity: 3 },
    { itemId: ItemId.FIBER, quantity: 1 },
  ]);
  const crafted = craft({ ...state, inventory }, 'hammer').state;
  assert.equal(countItem(crafted.inventory, HAMMER), 1);
  assert.equal(countItem(crafted.inventory, ItemId.STICK), 0);
});

test('toda construção nova mostra o martelo na lista, antes dos materiais', () => {
  const options = listStructures(withSlots([planks(1)]), PROPERTY_ID);
  assert.equal(options.length, Object.keys(StructureKind).length);
  options.forEach(({ ingredients, isAvailable }) => {
    assert.deepEqual(ingredients[0], { itemId: HAMMER, owned: 0, required: 1 });
    assert.equal(isAvailable, false);
  });
  const [fence] = listStructures(withSlots([planks(1), hammer()]), PROPERTY_ID);
  assert.equal(fence.isAvailable, true);
  assert.equal(listStructures(withSlots([planks(1), hammer()]), RegionId.VILLAGE)[0].isAvailable, false);
});

test('usar o martelo na mão abre as construções, sem atrapalhar a colheita', () => {
  const opened = [];
  const useWith = (selectedSlot, isRipe = false) =>
    createHammerUse({
      store: createGameStore(withSlots([hammer(), planks(1)], { selectedSlot })),
      farming: { isFacingRipe: () => isRipe },
      openPlans: () => opened.push(selectedSlot),
    }).use();
  assert.equal(useWith(0), true);
  assert.equal(useWith(1), false);
  assert.equal(useWith(0, true), false);
  assert.deepEqual(opened, [0]);
});
