import { ItemId } from '../items.js';
import { RegionId } from '../regionIds.js';
import { hasGear } from './gear.js';
import { isSubmerged } from './seaPlaces.js';

export const Gait = Object.freeze({ WALK: 'walk', SWIM: 'swim', FLOAT: 'float', ROW: 'row' });

const FIN_PACE = 1.35;

export const gaitOf = ({ sea }, regionId) => {
  if (isSubmerged(regionId)) return Gait.SWIM;
  if (regionId !== RegionId.OPEN_SEA) return Gait.WALK;
  return sea.isAboard ? Gait.ROW : Gait.FLOAT;
};

const isInWater = (gait) => gait === Gait.SWIM || gait === Gait.FLOAT;

export const gaitPace = (state, gait) => (isInWater(gait) && hasGear(state, ItemId.FINS) ? FIN_PACE : 1);
