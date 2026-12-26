import { Condition, conditionOf, isTool } from './durability.js';
import { TOOL_DURABILITY } from './durabilityConfig.js';

export const WearEvent = Object.freeze({ LOW: 'low', BROKEN: 'broken' });

const resolveEvent = (before, after) => {
  if (after.durability === 0) return WearEvent.BROKEN;
  const hasCrossed = conditionOf(before) !== Condition.LOW && conditionOf(after) === Condition.LOW;
  return hasCrossed ? WearEvent.LOW : null;
};

export const wearTool = (state, index) => {
  const tool = state.inventory[index] ?? null;
  if (tool === null || !isTool(tool.itemId)) return { state, wear: null };
  const durability = Math.max(0, tool.durability - TOOL_DURABILITY[tool.itemId].wear);
  const worn = { ...tool, durability };
  return {
    state: { ...state, inventory: state.inventory.with(index, durability > 0 ? worn : null) },
    wear: { itemId: tool.itemId, durability, event: resolveEvent(tool, worn) },
  };
};

export const withWear = (result, index) =>
  result.ok ? { ...result, ...wearTool(result.state, index) } : result;
