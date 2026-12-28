import { createPreference } from '../controls/preference.js';

const PREFERENCE_KEY = 'cozy-valley/effects';

export const EffectsMode = Object.freeze({ FULL: 'full', REDUCED: 'reduced' });

const MODE_LABELS = Object.freeze({
  [EffectsMode.FULL]: 'Completos',
  [EffectsMode.REDUCED]: 'Reduzidos',
});

export const createVisualEffects = (openStorage, { prefersCalm = false } = {}) => {
  const preference = createPreference(openStorage, {
    key: PREFERENCE_KEY,
    values: Object.values(EffectsMode),
    fallback: prefersCalm ? EffectsMode.REDUCED : EffectsMode.FULL,
  });
  let mode = preference.read();

  return {
    get mode() {
      return mode;
    },
    get isReduced() {
      return mode === EffectsMode.REDUCED;
    },
    setMode(next) {
      if (!Object.values(EffectsMode).includes(next)) return;
      mode = next;
      preference.write(next);
    },
  };
};

export const describeEffects = (currentMode, closeChoice) => ({
  title: 'Efeitos visuais',
  text: 'Com os efeitos reduzidos, chuva, neve e neblina ficam leves, sem folhas nem sombras de nuvem. O clima e a fazenda são os mesmos.',
  options: [
    ...Object.entries(MODE_LABELS).map(([mode, label]) => ({
      choice: mode,
      label: mode === currentMode ? `✔ ${label}` : label,
    })),
    { choice: closeChoice, label: 'Voltar' },
  ],
});
