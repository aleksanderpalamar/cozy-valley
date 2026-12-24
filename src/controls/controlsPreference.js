const PREFERENCE_KEY = 'cozy-valley/controls';

export const ControlsMode = Object.freeze({
  AUTO: 'auto',
  TOUCH: 'touch',
  KEYS: 'keys',
});

const isMode = (value) => Object.values(ControlsMode).includes(value);

export const createControlsPreference = (openStorage) => ({
  read() {
    try {
      const mode = openStorage().getItem(PREFERENCE_KEY);
      return isMode(mode) ? mode : ControlsMode.AUTO;
    } catch {
      return ControlsMode.AUTO;
    }
  },
  write(mode) {
    try {
      openStorage().setItem(PREFERENCE_KEY, mode);
      return true;
    } catch {
      return false;
    }
  },
});
