import { LOW_RATIO, TOOL_DURABILITY, WORN_RATIO } from './durabilityConfig.js';

export const Condition = Object.freeze({ GOOD: 'good', WORN: 'worn', LOW: 'low' });

export const isTool = (itemId) => Object.hasOwn(TOOL_DURABILITY, itemId);

export const maxDurabilityOf = (itemId) => TOOL_DURABILITY[itemId].max;

export const createTool = (itemId) => ({
  itemId,
  quantity: 1,
  durability: maxDurabilityOf(itemId),
});

export const conditionOf = ({ itemId, durability }) => {
  const max = maxDurabilityOf(itemId);
  if (durability <= max * LOW_RATIO) return Condition.LOW;
  return durability < max * WORN_RATIO ? Condition.WORN : Condition.GOOD;
};

const needsIdentity = (slot) =>
  slot !== null && isTool(slot.itemId) && slot.toolId === undefined;

export const issueTools = (inventory, lastToolId) => {
  let lastId = lastToolId;
  const slots = inventory.map((slot) => {
    if (!needsIdentity(slot)) return slot;
    lastId += 1;
    return { ...slot, toolId: `t${lastId}` };
  });
  return { inventory: slots, lastToolId: lastId };
};

export const findToolSlot = (inventory, toolId) =>
  inventory.findIndex((slot) => slot !== null && isTool(slot.itemId) && slot.toolId === toolId);
