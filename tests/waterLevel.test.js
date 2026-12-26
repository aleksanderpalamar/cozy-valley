import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ItemId } from '../src/domain/items.js';
import { WaterLevel, waterCapacityOf, waterLevelOf } from '../src/domain/waterLevel.js';

const levelsOf = (itemId, waters) =>
  waters.map((water) => waterLevelOf({ itemId, quantity: 1, water }));
const { EMPTY, LOW, GOOD } = WaterLevel;

test('regador e cantil têm nível de água, e os outros itens não', () => {
  assert.equal(waterCapacityOf(ItemId.WATERING_CAN), 20);
  assert.equal(waterCapacityOf(ItemId.CANTEEN), 5);
  assert.equal(waterCapacityOf(ItemId.HOE), null);
  assert.equal(waterCapacityOf(ItemId.TURNIP), null);
});

test('a barrinha avisa quando a água está acabando e quando acabou', () => {
  assert.deepEqual(levelsOf(ItemId.WATERING_CAN, [undefined, 0, 1, 5, 6, 20]), [EMPTY, EMPTY, LOW, LOW, GOOD, GOOD]);
  assert.deepEqual(levelsOf(ItemId.CANTEEN, [undefined, 0, 1, 2, 5]), [EMPTY, EMPTY, LOW, GOOD, GOOD]);
});
