import { Prop } from '../../domain/props.js';

const look = (overrides) =>
  Object.freeze({ variants: 1, columns: 1, flat: false, jitter: 0, lift: 0, behind: 0, ...overrides });

export const FOREST_LOOKS = Object.freeze({
  [Prop.ARAUCARIA]: look({ variants: 2, jitter: 3 }),
  [Prop.CANOPY_TREE]: look({ variants: 3, jitter: 4 }),
  [Prop.IMBUIA]: look({ jitter: 3 }),
  [Prop.GREAT_IMBUIA]: look({ columns: 3 }),
  [Prop.TREE_FERN]: look({ variants: 2, jitter: 3 }),
  [Prop.UNDERGROWTH]: look({ variants: 3, jitter: 3 }),
  [Prop.YERBA_MATE]: look({ jitter: 2 }),
  [Prop.FERN]: look({ variants: 2, jitter: 2 }),
  [Prop.LEAF_LITTER]: look({ variants: 3, flat: true, jitter: 2 }),
  [Prop.BROMELIAD]: look({ jitter: 2 }),
  [Prop.PINE_CONE]: look({ flat: true }),
  [Prop.RING_STONE]: look({ variants: 3 }),
  [Prop.OLD_HEARTH]: look({ columns: 2, flat: true }),
  [Prop.GNARLED_ROOTS]: look({ behind: 2 }),
  [Prop.LOG_SEAT]: look({ columns: 2 }),
  [Prop.STEPPING_STONE]: look({ variants: 2, flat: true }),
});
