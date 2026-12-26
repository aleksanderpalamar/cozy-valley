import { ItemId } from './items.js';

const tool = (max, wear) => Object.freeze({ max, wear });

export const TOOL_DURABILITY = Object.freeze({
  [ItemId.HOE]: tool(200, 1),
  [ItemId.WATERING_CAN]: tool(300, 1),
  [ItemId.AXE]: tool(150, 1),
  [ItemId.PICKAXE]: tool(150, 1),
  [ItemId.HAMMER]: tool(100, 1),
  [ItemId.FISHING_ROD]: tool(80, 1),
});

export const WORN_RATIO = 0.5;
export const LOW_RATIO = 0.15;
