import assert from 'node:assert/strict';
import { test } from 'node:test';
import { craft } from '../src/domain/crafting.js';
import { createTool } from '../src/domain/durability.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { createGameState } from '../src/domain/gameState.js';
import { addItems, createInventory } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { weighSlots } from '../src/domain/load.js';
import { useKindOf } from '../src/domain/consume.js';
import { WATERING_CAN_CAPACITY, canRefill, refillCan } from '../src/domain/wateringCan.js';
import { waterIn } from '../src/domain/waterContainers.js';
import { SAVE_MIGRATIONS } from '../src/saves/saveMigrations.js';
import { captureSaveData } from '../src/saves/saveData.js';
import { isValidSaveData } from '../src/saves/saveSchema.js';
import { FIELD, useItem } from './support/wildScenario.js';

const CAN = ItemId.WATERING_CAN;
const slotOf = ({ inventory }, itemId) => inventory.findIndex((slot) => slot?.itemId === itemId);
const holdCan = (water, state = createGameState()) => {
  const index = slotOf(state, CAN);
  return {
    ...state,
    selectedSlot: index,
    inventory: state.inventory.with(index, { ...state.inventory[index], water }),
  };
};
const heldWater = (state) => waterIn(state.inventory[state.selectedSlot]);
const tilled = (state) => useItem(state, ItemId.HOE, FIELD).state;

test('a partida começa com o regador cheio, e um fabricado vem vazio', () => {
  const state = createGameState();
  assert.equal(waterIn(state.inventory[slotOf(state, CAN)]), WATERING_CAN_CAPACITY);
  const { inventory } = addItems(createInventory(24), [
    { itemId: ItemId.STICK, quantity: 4 },
    { itemId: ItemId.STONE, quantity: 2 },
    { itemId: ItemId.ROPE, quantity: 1 },
  ]);
  const crafted = craft({ ...state, inventory }, 'watering-can').state;
  assert.equal(waterIn(crafted.inventory[slotOf(crafted, CAN)]), 0);
});

test('cada rega usa uma medida de água, e regar o que já está molhado não usa nada', () => {
  const state = tilled(holdCan(5));
  const watered = useItem(state, CAN, FIELD);
  assert.equal(watered.ok, true);
  assert.equal(heldWater(watered.state), 4);
  assert.equal(heldWater(state), 5);
  assert.equal(useItem(watered.state, CAN, FIELD).reason, FailureReason.ALREADY_WET);
});

test('vazio, o regador não rega e explica onde encher', () => {
  const state = tilled(holdCan(0));
  assert.equal(useItem(state, CAN, FIELD).reason, FailureReason.CAN_EMPTY);
  assert.equal(useItem(holdCan(0), CAN, FIELD).reason, FailureReason.NOT_TILLED);
});

test('encher completa a água, sem mudar peso, desgaste, energia nem o outro regador', () => {
  const spare = { ...createTool(CAN), toolId: 't9', water: 3 };
  const base = holdCan(7);
  const state = { ...base, inventory: base.inventory.with(12, spare) };
  const { ok, state: full } = refillCan(state);
  assert.equal(ok, true);
  assert.equal(heldWater(full), WATERING_CAN_CAPACITY);
  assert.equal(full.inventory[12], spare);
  assert.equal(weighSlots(full.inventory), weighSlots(state.inventory));
  assert.equal(full.inventory[1].durability, state.inventory[1].durability);
  assert.equal(full.stamina, state.stamina);
});

test('só enche com o regador na mão e com espaço para a água', () => {
  assert.equal(canRefill(holdCan(3)), true);
  assert.equal(canRefill(holdCan(WATERING_CAN_CAPACITY)), false);
  assert.equal(refillCan(holdCan(WATERING_CAN_CAPACITY)).reason, FailureReason.CAN_FULL);
  assert.equal(canRefill({ ...holdCan(3), selectedSlot: 0 }), false);
  assert.equal(canRefill({ ...holdCan(3), selectedSlot: 11 }), false);
});

test('a água do regador não é para beber', () => assert.equal(useKindOf(CAN), null));

test('saves da versão 16 recebem os regadores cheios, onde estiverem, e nada mais muda', () => {
  const data = JSON.parse(JSON.stringify(captureSaveData(holdCan(0))));
  const empty = { itemId: CAN, quantity: 1, durability: 20, toolId: 't2' };
  const old = {
    ...data,
    inventory: data.inventory.with(1, null),
    homeChest: data.homeChest.with(4, empty),
  };
  const migrated = SAVE_MIGRATIONS[16](old);
  assert.deepEqual(migrated, {
    ...old,
    homeChest: data.homeChest.with(4, { ...empty, water: WATERING_CAN_CAPACITY }),
  });
  assert.equal(isValidSaveData(migrated), true);
  [-1, 1.5, WATERING_CAN_CAPACITY + 1, 'x'].forEach((water) =>
    assert.equal(
      isValidSaveData({ ...old, homeChest: data.homeChest.with(4, { ...empty, water }) }),
      false,
    ),
  );
});
