import { HairStyle } from '../domain/protagonist/lookCatalog.js';
import { AFRO } from './parts/hair/afro.js';
import { BOB } from './parts/hair/bob.js';
import { BRAIDS } from './parts/hair/braids.js';
import { BUN } from './parts/hair/bun.js';
import { CURLY } from './parts/hair/curly.js';
import { LONG } from './parts/hair/long.js';
import { PONYTAIL } from './parts/hair/ponytail.js';
import { SHORT } from './parts/hair/short.js';

export const HAIR_STYLES = Object.freeze({
  [HairStyle.BOB]: BOB,
  [HairStyle.SHORT]: SHORT,
  [HairStyle.LONG]: LONG,
  [HairStyle.BRAIDS]: BRAIDS,
  [HairStyle.PONYTAIL]: PONYTAIL,
  [HairStyle.BUN]: BUN,
  [HairStyle.CURLY]: CURLY,
  [HairStyle.AFRO]: AFRO,
});
