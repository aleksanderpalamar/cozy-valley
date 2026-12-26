import { createMusicSettings } from './musicSettings.js';
import { createSoundGroup } from './soundGroup.js';
import { MAX_VOLUME } from './volumeSetting.js';

export const createAudioSettings = (openStorage) => {
  const master = createSoundGroup(openStorage, 'master', { fallback: MAX_VOLUME });
  const music = createMusicSettings(openStorage, { master });
  const ambience = createSoundGroup(openStorage, 'ambience', { master });
  const effects = createSoundGroup(openStorage, 'effects', { master });

  return {
    master,
    music,
    ambience,
    effects,
    onChange(listener) {
      const stops = [music, ambience, effects].map((group) => group.onChange(() => listener()));
      return () => stops.forEach((stop) => stop());
    },
  };
};
