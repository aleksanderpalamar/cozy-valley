import { ItemId } from './items.js';
import { GAME_HOUR } from './time/timeConfig.js';

export const CropId = Object.freeze({
  TURNIP: 'turnip',
  PUMPKIN: 'pumpkin',
  RADISH: 'radish',
});

export const LAST_STAGE = 3;

export const CROPS = Object.freeze({
  [CropId.TURNIP]: Object.freeze({ stageMs: 2 * GAME_HOUR, produce: ItemId.TURNIP }),
  [CropId.PUMPKIN]: Object.freeze({ stageMs: 4 * GAME_HOUR, produce: ItemId.PUMPKIN }),
  [CropId.RADISH]: Object.freeze({ stageMs: GAME_HOUR, produce: ItemId.RADISH }),
});
