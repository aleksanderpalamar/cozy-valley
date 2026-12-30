import { Prop } from '../../domain/props.js';

const look = (overrides) =>
  Object.freeze({ variants: 1, columns: 1, flat: false, jitter: 0, lift: 0, behind: 0, ...overrides });

export const SEA_LOOKS = Object.freeze({
  [Prop.SEAGRASS]: look({ variants: 3, jitter: 3 }),
  [Prop.KELP]: look({ variants: 3, jitter: 3 }),
  [Prop.GLOW_WEED]: look({ variants: 2, jitter: 3 }),
  [Prop.SEA_PEN]: look({ jitter: 2 }),
  [Prop.ANEMONE]: look({ jitter: 1 }),
  [Prop.BRAIN_CORAL]: look({ variants: 2 }),
  [Prop.BRANCH_CORAL]: look({ variants: 2, jitter: 1 }),
  [Prop.SEA_FAN]: look({ variants: 3, jitter: 1 }),
  [Prop.SEA_SPONGE]: look({ variants: 2 }),
  [Prop.SEA_ROCK]: look({ variants: 3 }),
  [Prop.SEA_PEBBLES]: look({ variants: 2, flat: true, jitter: 2 }),
  [Prop.SEA_SHELL]: look({ variants: 2, flat: true, jitter: 2 }),
  [Prop.OLD_ANCHOR]: look({ columns: 2 }),
  [Prop.SUNKEN_BOAT]: look({ columns: 7 }),
  [Prop.CLAY_JAR]: look({ variants: 2 }),
  [Prop.SEA_MARK]: look({ variants: 1 }),
  [Prop.SEA_STACK]: look({ variants: 3 }),
});
