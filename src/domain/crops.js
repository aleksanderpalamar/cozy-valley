import { ItemId } from './items.js';

export const CropId = Object.freeze({
  TURNIP: 'turnip',
  PUMPKIN: 'pumpkin',
  RADISH: 'radish',
});

export const LAST_STAGE = 3;

export const CROPS = Object.freeze({
  [CropId.TURNIP]: Object.freeze({ stageMs: 8_000, produce: ItemId.TURNIP }),
  [CropId.PUMPKIN]: Object.freeze({ stageMs: 14_000, produce: ItemId.PUMPKIN }),
  [CropId.RADISH]: Object.freeze({ stageMs: 5_000, produce: ItemId.RADISH }),
});
