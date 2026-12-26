import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CROPS, CropId, LAST_STAGE } from '../src/domain/crops.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { FarmAction, applyItem } from '../src/domain/farmActions.js';
import { MAX_STACK, countItem, createInventory } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { MOISTURE_MS } from '../src/domain/plots.js';

const target = { column: 1, row: 1 };
const tilled = { moistureMs: 0, crop: null };
const planted = (growthMs = 0) => ({ moistureMs: 0, crop: { cropId: CropId.TURNIP, growthMs } });
const mature = planted(CROPS[CropId.TURNIP].stageMs * LAST_STAGE);
const seeds = createInventory(3, [{ itemId: ItemId.TURNIP_SEEDS, quantity: 2 }]);

const can = createInventory(3, [{ itemId: ItemId.WATERING_CAN, quantity: 1, water: 5 }]);

const apply = ({ plot, itemId = null, inventory = seeds, isTillable = () => true }) =>
  applyItem({
    plots: new Map(plot ? [['1,1', plot]] : []),
    inventory,
    selectedSlot: 0,
    itemId,
    target,
    isTillable,
  });

test('a enxada prepara a terra em área de cultivo', () => {
  const result = apply({ itemId: ItemId.HOE });

  assert.equal(result.action, FarmAction.TILL);
  assert.deepEqual(result.plots.get('1,1'), tilled);
});

test('o plantio consome uma semente', () => {
  const result = apply({ plot: tilled, itemId: ItemId.TURNIP_SEEDS });

  assert.equal(result.action, FarmAction.PLANT);
  assert.deepEqual(result.plots.get('1,1').crop, { cropId: CropId.TURNIP, growthMs: 0 });
  assert.equal(countItem(result.inventory, ItemId.TURNIP_SEEDS), 1);
});

test('o regador molha a terra preparada, com ou sem planta', () => {
  for (const plot of [tilled, planted()]) {
    const result = apply({ plot, itemId: ItemId.WATERING_CAN, inventory: can });

    assert.equal(result.action, FarmAction.WATER);
    assert.deepEqual(result.plots.get('1,1'), { ...plot, moistureMs: MOISTURE_MS });
  }
});

test('a planta madura é colhida com qualquer item e a terra continua preparada', () => {
  for (const itemId of [null, ItemId.HOE, ItemId.WATERING_CAN, ItemId.TURNIP_SEEDS]) {
    const result = apply({ plot: mature, itemId });

    assert.equal(result.action, FarmAction.HARVEST);
    assert.equal(result.harvested, ItemId.TURNIP);
    assert.equal(countItem(result.inventory, ItemId.TURNIP), 1);
    assert.deepEqual(result.plots.get('1,1'), tilled);
  }
});

const full = createInventory(1, [{ itemId: ItemId.PUMPKIN, quantity: MAX_STACK }]);
const wet = { moistureMs: 1, crop: null };
const invalidCases = [
  ['arar fora do canteiro', { itemId: ItemId.HOE, isTillable: () => false }, FailureReason.NOT_FARMLAND],
  ['arar terra já preparada', { itemId: ItemId.HOE, plot: tilled }, FailureReason.ALREADY_TILLED],
  ['arar sobre uma planta', { itemId: ItemId.HOE, plot: planted() }, FailureReason.STILL_GROWING],
  ['regar terra não preparada', { itemId: ItemId.WATERING_CAN }, FailureReason.NOT_TILLED],
  ['regar terra molhada', { itemId: ItemId.WATERING_CAN, plot: wet }, FailureReason.ALREADY_WET],
  ['plantar em terra não preparada', { itemId: ItemId.TURNIP_SEEDS }, FailureReason.NOT_TILLED],
  ['plantar sobre outra planta', { itemId: ItemId.TURNIP_SEEDS, plot: planted() }, FailureReason.STILL_GROWING],
  ['plantar sem sementes', { itemId: ItemId.PUMPKIN_SEEDS, plot: tilled }, FailureReason.NOT_ENOUGH_ITEMS],
  ['usar um item colhido', { itemId: ItemId.TURNIP, plot: tilled }, FailureReason.NOT_USABLE],
  ['agir de mãos vazias', { plot: tilled }, FailureReason.NOTHING_SELECTED],
  ['colher com o inventário cheio', { plot: mature, inventory: full }, FailureReason.INVENTORY_FULL],
];

for (const [description, input, reason] of invalidCases) {
  test(`ação inválida: ${description}`, () => {
    assert.deepEqual(apply(input), { ok: false, reason });
  });
}

test('a semente de abóbora gera uma abóbora', () => {
  const crop = { cropId: CropId.PUMPKIN, growthMs: CROPS[CropId.PUMPKIN].stageMs * LAST_STAGE };
  const inventory = createInventory(2, [{ itemId: ItemId.PUMPKIN_SEEDS, quantity: 1 }]);
  const sown = apply({ plot: tilled, itemId: ItemId.PUMPKIN_SEEDS, inventory });

  assert.equal(sown.plots.get('1,1').crop.cropId, CropId.PUMPKIN);
  assert.equal(apply({ plot: { ...tilled, crop } }).harvested, ItemId.PUMPKIN);
});
