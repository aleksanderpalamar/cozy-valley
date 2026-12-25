import { countItem } from './inventory.js';
import { ItemId } from './items.js';

export const TOOLS = Object.freeze([
  ItemId.HOE,
  ItemId.WATERING_CAN,
  ItemId.AXE,
  ItemId.PICKAXE,
  ItemId.FISHING_ROD,
  ItemId.CANTEEN,
]);

export const isAlreadyOwned = (inventory, itemId) =>
  TOOLS.includes(itemId) && countItem(inventory, itemId) > 0;
