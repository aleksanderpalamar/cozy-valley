import { ControlsMode } from './controlsPreference.js';

export const InputKind = Object.freeze({
  TOUCH: 'touch',
  MOUSE: 'mouse',
  KEYBOARD: 'keyboard',
});

const resolveTouch = ({ mode, isTouchFirst, lastInput }) => {
  switch (mode) {
    case ControlsMode.TOUCH:
      return true;
    case ControlsMode.KEYS:
      return false;
    default:
      return isTouchFirst || lastInput === InputKind.TOUCH;
  }
};

export const createControlsState = ({ preference, isTouchFirst }) => {
  let current = { mode: preference.read(), isTouchFirst, lastInput: null };
  const listeners = new Set();

  const change = (changes) => {
    const wasTouch = resolveTouch(current);
    current = { ...current, ...changes };
    if (resolveTouch(current) !== wasTouch) listeners.forEach((listener) => listener());
  };

  return {
    get mode() {
      return current.mode;
    },
    get isTouch() {
      return resolveTouch(current);
    },
    setMode(mode) {
      preference.write(mode);
      change({ mode });
    },
    noteInput: (lastInput) => change({ lastInput }),
    noteDevice: (nextIsTouchFirst) => change({ isTouchFirst: nextIsTouchFirst }),
    onChange(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
};
