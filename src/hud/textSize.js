import { createPreference } from '../controls/preference.js';

const PREFERENCE_KEY = 'cozy-valley/reading-size';

export const TextSize = Object.freeze({ SMALL: 'small', MEDIUM: 'medium', LARGE: 'large' });

const SIZES = Object.freeze(Object.values(TextSize));

export const nextTextSize = (size) => SIZES[(SIZES.indexOf(size) + 1) % SIZES.length];

export const createTextSizePreference = (openStorage) =>
  createPreference(openStorage, {
    key: PREFERENCE_KEY,
    values: SIZES,
    fallback: TextSize.MEDIUM,
  });
