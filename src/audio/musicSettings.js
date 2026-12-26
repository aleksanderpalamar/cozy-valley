import { createPreference } from '../controls/preference.js';

export const MAX_VOLUME = 10;

const DEFAULT_VOLUME = 6;
const Sound = Object.freeze({ ON: 'on', MUTED: 'muted' });

const isVolume = (volume) => Number.isInteger(volume) && volume >= 0 && volume <= MAX_VOLUME;

export const createMusicSettings = (openStorage) => {
  const volumePreference = createPreference(openStorage, {
    key: 'cozy-valley/music-volume',
    values: Array.from({ length: MAX_VOLUME + 1 }, (_, volume) => String(volume)),
    fallback: String(DEFAULT_VOLUME),
  });
  const soundPreference = createPreference(openStorage, {
    key: 'cozy-valley/music',
    values: Object.values(Sound),
    fallback: Sound.ON,
  });
  const listeners = new Set();
  let volume = Number(volumePreference.read());
  let isMuted = soundPreference.read() === Sound.MUTED;

  const readLevel = () => (isMuted ? 0 : (volume / MAX_VOLUME) ** 2);
  const notify = () => listeners.forEach((listener) => listener(readLevel()));

  return {
    get volume() {
      return volume;
    },
    get isMuted() {
      return isMuted;
    },
    get level() {
      return readLevel();
    },
    setVolume(next) {
      if (!isVolume(next)) return;
      volume = next;
      volumePreference.write(String(next));
      notify();
    },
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
