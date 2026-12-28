import { MomentId } from '../lore/storyIds.js';
import { ActivityId } from './festivalIds.js';

export const FESTIVAL_MOMENTS = Object.freeze({
  [ActivityId.BOUQUET]: MomentId.FLOWERS_FEAST,
  [ActivityId.SUNSET]: MomentId.SUN_FEAST,
  [ActivityId.SHARED_TABLE]: MomentId.HARVEST_FEAST,
  [ActivityId.QUIET_LIGHTS]: MomentId.LIGHTS_FEAST,
});
