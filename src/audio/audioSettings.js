import { createMusicSettings } from './musicSettings.js';
import { createVolumeSetting } from './volumeSetting.js';

export const createAudioSettings = (openStorage) => {
  const music = createMusicSettings(openStorage);
  const effects = createVolumeSetting(openStorage, 'cozy-valley/effects-volume');
  const ambience = createVolumeSetting(openStorage, 'cozy-valley/ambience-volume');

  return {
    music,
    effects,
    ambience,
    onChange(listener) {
      const stops = [music, effects, ambience].map((setting) => setting.onChange(() => listener()));
      return () => stops.forEach((stop) => stop());
    },
  };
};
