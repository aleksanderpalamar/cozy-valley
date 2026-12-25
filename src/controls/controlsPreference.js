import { createPreference } from './preference.js';

const PREFERENCE_KEY = 'cozy-valley/controls';

export const ControlsMode = Object.freeze({
  AUTO: 'auto',
  TOUCH: 'touch',
  KEYS: 'keys',
});

export const createControlsPreference = (openStorage) =>
  createPreference(openStorage, {
    key: PREFERENCE_KEY,
    values: Object.values(ControlsMode),
    fallback: ControlsMode.AUTO,
  });
