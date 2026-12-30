import { isTool, maxDurabilityOf } from '../domain/durability.js';

const TOOL_ID = /^t([1-9]\d*)$/;

const isDurability = (itemId, durability) =>
  Number.isInteger(durability) && durability > 0 && durability <= maxDurabilityOf(itemId);

export const isToolRecord = ({ itemId, durability, toolId }) =>
  isTool(itemId)
    ? isDurability(itemId, durability) && typeof toolId === 'string' && TOOL_ID.test(toolId)
    : durability === undefined && toolId === undefined;

const listToolIds = ({ inventory, homeChest, homestead, home, drops }) =>
  [
    inventory,
    homeChest,
    drops.map(({ slot }) => slot),
    ...[...homestead.buildings, ...home.furniture].map(({ storage }) => storage),
  ]
    .flat()
    .flatMap((slot) => slot?.toolId ?? []);

export const areToolsCoherent = (data) => {
  const ids = listToolIds(data);
  return (
    new Set(ids).size === ids.length &&
    ids.every((toolId) => Number(toolId.match(TOOL_ID)[1]) <= data.lastToolId)
  );
};
