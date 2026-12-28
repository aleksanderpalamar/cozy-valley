import { FESTIVAL_MOMENTS } from '../../src/domain/festival/festivalMoments.js';
import { MomentId } from '../../src/domain/lore/storyIds.js';

const FEASTS = Object.values(FESTIVAL_MOMENTS);

export const EVERYDAY_MOMENTS = Object.freeze(
  Object.values(MomentId).filter((momentId) => !FEASTS.includes(momentId)).sort(),
);
