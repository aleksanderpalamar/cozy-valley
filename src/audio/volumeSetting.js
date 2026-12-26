import { createPreference } from '../controls/preference.js';

export const MAX_VOLUME = 10;

const DEFAULT_VOLUME = 6;

const isVolume = (volume) => Number.isInteger(volume) && volume >= 0 && volume <= MAX_VOLUME;

export const createVolumeSetting = (openStorage, key, fallback = DEFAULT_VOLUME) => {
  const preference = createPreference(openStorage, {
    key,
    values: Array.from({ length: MAX_VOLUME + 1 }, (_, volume) => String(volume)),
    fallback: String(fallback),
  });
  const listeners = new Set();
  let volume = Number(preference.read());

  const readLevel = () => (volume / MAX_VOLUME) ** 2;

  return {
    get volume() {
      return volume;
    },
    get level() {
      return readLevel();
    },
    setVolume(next) {
      if (!isVolume(next)) return;
      volume = next;
      preference.write(String(next));
      listeners.forEach((listener) => listener(readLevel()));
    },
    onChange(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
};
