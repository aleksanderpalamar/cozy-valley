import { createPreference } from '../controls/preference.js';
import { createVolumeSetting } from './volumeSetting.js';

const Sound = Object.freeze({ ON: 'on', MUTED: 'muted' });

export const createSoundGroup = (openStorage, name, { fallback, master = null } = {}) => {
  const setting = createVolumeSetting(openStorage, `cozy-valley/${name}-volume`, fallback);
  const soundPreference = createPreference(openStorage, {
    key: `cozy-valley/${name}`,
    values: Object.values(Sound),
    fallback: Sound.ON,
  });
  const listeners = new Set();
  let isMuted = soundPreference.read() === Sound.MUTED;

  const readLevel = () => (isMuted ? 0 : setting.level * (master?.level ?? 1));
  const notify = () => listeners.forEach((listener) => listener(readLevel()));

  setting.onChange(notify);
  master?.onChange(notify);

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
