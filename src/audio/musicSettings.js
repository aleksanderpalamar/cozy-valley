import { createSoundGroup } from './soundGroup.js';
import { MAX_VOLUME } from './volumeSetting.js';

export { MAX_VOLUME };

export const createMusicSettings = (openStorage, options) =>
  createSoundGroup(openStorage, 'music', options);
