import { applyItem } from '../domain/farmActions.js';
import { createInventory } from '../domain/inventory.js';
import { ItemId } from '../domain/items.js';
import { advancePlots, plotKey } from '../domain/plots.js';
import { Terrain } from '../domain/terrain.js';

export const INVENTORY_CAPACITY = 9;

const STARTING_ITEMS = Object.freeze([
  Object.freeze({ itemId: ItemId.HOE, quantity: 1 }),
  Object.freeze({ itemId: ItemId.WATERING_CAN, quantity: 1 }),
  Object.freeze({ itemId: ItemId.TURNIP_SEEDS, quantity: 15 }),
  Object.freeze({ itemId: ItemId.PUMPKIN_SEEDS, quantity: 10 }),
]);

const createTillableCheck =
  (map) =>
  ({ column, row }) =>
    map.terrain[row]?.[column] === Terrain.SOIL && !map.solid[row][column];

export const createFarmingSession = ({ map, presenter }) => {
  const isTillable = createTillableCheck(map);
  let plots = new Map();
  let inventory = createInventory(INVENTORY_CAPACITY, STARTING_ITEMS);
  let selectedSlot = 0;

  const attempt = (target) => {
    const itemId = inventory[selectedSlot]?.itemId ?? null;
    return applyItem({ plots, inventory, itemId, target, isTillable });
  };

  presenter.renderInventory(inventory, selectedSlot);

  return {
    isTillable,
    hasCrop: (target) => Boolean(plots.get(plotKey(target))?.crop),
    canUse: (target) => attempt(target).ok,
    selectSlot(slot) {
      if (!(slot in inventory)) return;
      selectedSlot = slot;
      presenter.renderInventory(inventory, selectedSlot);
    },
    use(target) {
      const result = attempt(target);
      if (result.ok) {
        ({ plots, inventory } = result);
        presenter.renderPlots(plots);
        presenter.renderInventory(inventory, selectedSlot);
      }
      presenter.showResult(result, target);
    },
    advance(elapsedMs) {
      const advanced = advancePlots(plots, elapsedMs);
      plots = advanced.plots;
      if (advanced.changed) presenter.renderPlots(plots);
    },
  };
};
