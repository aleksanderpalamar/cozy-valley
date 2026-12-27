import { CAVE_LEVELS } from '../../src/domain/cave/caveLevels.js';
import { HARVESTABLES, strikeNode } from '../../src/domain/harvesting.js';
import { ItemId } from '../../src/domain/items.js';
import { resolveLand } from '../../src/domain/land.js';
import { regionMapOf } from '../../src/domain/regionMaps.js';

export const mine = (state, { any }) => {
  const { regionId } = any(CAVE_LEVELS);
  const map = resolveLand(regionMapOf(regionId), regionId, state);
  const target = any(map.props.filter(({ type }) => type in HARVESTABLES));
  return strikeNode(state, { regionId, map, target, itemId: ItemId.PICKAXE, strikes: 99 });
};
