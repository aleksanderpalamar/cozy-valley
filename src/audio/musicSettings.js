import { createPreference } from '../controls/preference.js';
import { MAX_VOLUME, createVolumeSetting } from './volumeSetting.js';

export { MAX_VOLUME };

const Sound = Object.freeze({ ON: 'on', MUTED: 'muted' });

export const createMusicSettings = (openStorage) => {
  const setting = createVolumeSetting(openStorage, 'cozy-valley/music-volume');
  const soundPreference = createPreference(openStorage, {
    key: 'cozy-valley/music',
    values: Object.values(Sound),
    fallback: Sound.ON,
  });
  const listeners = new Set();
  let isMuted = soundPreference.read() === Sound.MUTED;

  const readLevel = () => (isMuted ? 0 : setting.level);
  const notify = () => listeners.forEach((listener) => listener(readLevel()));

  setting.onChange(notify);

  return {
    get volume() {
      return setting.volume;
    },
    get isMuted() {
      return isMuted;
    },
    get level() {
      return readLevel();
    },
    setVolume: setting.setVolume,
    toggleMuted() {
      isMuted = !isMuted;
      soundPreference.write(isMuted ? Sound.MUTED : Sound.ON);
      notify();
    },
    onChange(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
};
