import { CROPS } from './crops.js';
import { FailureReason, failure } from './failureReason.js';
import { removeItem } from './inventory.js';
import { ItemId } from './items.js';
import { pickUp } from './load.js';
import { MOISTURE_MS, createPlot, isMature, isWet, plotKey } from './plots.js';
import { pourFromCan } from './wateringCan.js';
import { tendTiles } from './wilds.js';

export const FarmAction = Object.freeze({
  TILL: 'till',
  PLANT: 'plant',
  WATER: 'water',
  HARVEST: 'harvest',
  LEVEL: 'level',
});

const HARVEST_QUANTITY = 1;

const success = (context, action, plot, changes = {}) => ({
  ok: true,
  action,
  plots: new Map(context.plots).set(plotKey(context.target), plot),
  inventory: context.inventory,
  ...changes,
});

const till = (context) => {
  const { plot, target, isTillable } = context;
  if (!isTillable(target)) return failure(FailureReason.NOT_FARMLAND);
  if (plot?.crop) return failure(FailureReason.STILL_GROWING);
  if (plot) return failure(FailureReason.ALREADY_TILLED);
  return success(context, FarmAction.TILL, createPlot());
};

const level = ({ plot, plots, target, inventory }) => {
  if (!plot) return failure(FailureReason.NOT_TILLED);
  if (plot.crop) return failure(FailureReason.STILL_GROWING);
  const remaining = new Map(plots);
  remaining.delete(plotKey(target));
  return { ok: true, action: FarmAction.LEVEL, plots: remaining, inventory };
};

const water = (context) => {
  const { plot, inventory, selectedSlot } = context;
  if (!plot) return failure(FailureReason.NOT_TILLED);
  if (isWet(plot)) return failure(FailureReason.ALREADY_WET);
  const pouring = pourFromCan(inventory, selectedSlot);
  if (!pouring.ok) return pouring;
  return success(context, FarmAction.WATER, { ...plot, moistureMs: MOISTURE_MS }, {
    inventory: pouring.inventory,
  });
};

const plant = (cropId) => (context) => {
  const { plot, inventory, itemId } = context;
  if (!plot) return failure(FailureReason.NOT_TILLED);
  if (plot.crop) return failure(FailureReason.STILL_GROWING);

  const removal = removeItem(inventory, itemId, 1);
  if (!removal.ok) return removal;
  const planted = { ...plot, crop: { cropId, growthMs: 0 } };
  return success(context, FarmAction.PLANT, planted, {
    inventory: removal.inventory,
    planted: cropId,
  });
};

const harvest = (context) => {
  const { plot } = context;
  const { produce } = CROPS[plot.crop.cropId];
  const addition = pickUp(context, [{ itemId: produce, quantity: HARVEST_QUANTITY }]);
  if (!addition.ok) return addition;
  return success(context, FarmAction.HARVEST, { ...plot, crop: null }, {
    inventory: addition.inventory,
    harvested: produce,
  });
};

const ITEM_USES = Object.freeze({
  [ItemId.HOE]: till,
  [ItemId.WATERING_CAN]: water,
  [ItemId.PICKAXE]: level,
  ...Object.fromEntries(
    Object.entries(CROPS).map(([cropId, { seed }]) => [seed, plant(cropId)]),
  ),
});

export const applyItem = (request) => {
  const { plots, itemId, target, isTillable } = request;
  const plot = isTillable(target) ? (plots.get(plotKey(target)) ?? null) : null;
  const context = { ...request, plot };

  if (plot && isMature(plot)) return harvest(context);
  if (itemId === null) return failure(FailureReason.NOTHING_SELECTED);
  const use = ITEM_USES[itemId];
  return use ? use(context) : failure(FailureReason.NOT_USABLE);
};

export const workLand = (state, use) => {
  const result = applyItem({ ...state, ...use });
  if (!result.ok) return result;
  const { plots, inventory, ...outcome } = result;
  const wilds = tendTiles(state, [use.target]);
  return { ...outcome, state: { ...state, plots, inventory, wilds } };
};
