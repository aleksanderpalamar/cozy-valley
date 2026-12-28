import { createPreference } from '../controls/preference.js';
import { LightQuality, lowerQuality, lowestOf } from '../domain/illumination/quality.js';

export const LightingMode = Object.freeze({ CLASSIC: 'classic', ADVANCED: 'advanced' });

export const LightingIssue = Object.freeze({
  UNSUPPORTED: 'unsupported',
  FAILED: 'failed',
  TOO_SLOW: 'too-slow',
});

const MODE_KEY = 'cozy-valley/lighting';
const QUALITY_KEY = 'cozy-valley/lighting-quality';

export const createLighting = (openStorage, { isSupported, suggestedQuality }) => {
  const modes = createPreference(openStorage, {
    key: MODE_KEY,
    values: Object.values(LightingMode),
    fallback: LightingMode.CLASSIC,
  });
  const qualities = createPreference(openStorage, {
    key: QUALITY_KEY,
    values: Object.values(LightQuality),
    fallback: suggestedQuality,
  });
  let mode = modes.read();
  let quality = qualities.read();
  let ceiling = LightQuality.HIGH;
  let problem = null;

  const start = () => {
    ceiling = LightQuality.HIGH;
    problem = null;
  };

  return {
    get mode() {
      return mode;
    },
    get quality() {
      return quality;
    },
    get activeQuality() {
      return lowestOf(quality, ceiling);
    },
    get issue() {
      return isSupported() ? problem : LightingIssue.UNSUPPORTED;
    },
    get isActive() {
      return mode === LightingMode.ADVANCED && this.issue === null;
    },
    setMode(next) {
      if (!Object.values(LightingMode).includes(next)) return;
      mode = next;
      start();
      modes.write(next);
    },
    setQuality(next) {
      if (!Object.values(LightQuality).includes(next)) return;
      quality = next;
      start();
      qualities.write(next);
    },
    ease() {
      const lower = lowerQuality(this.activeQuality);
      if (lower === null) problem = LightingIssue.TOO_SLOW;
      else ceiling = lower;
    },
    fail() {
      problem = LightingIssue.FAILED;
    },
  };
};
