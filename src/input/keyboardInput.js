import { NO_INTENT } from '../domain/movement.js';

const MOVEMENT_KEYS = Object.freeze({
  up: ['W', 'UP'],
  down: ['S', 'DOWN'],
  left: ['A', 'LEFT'],
  right: ['D', 'RIGHT'],
});

const USE_KEYS = Object.freeze(['SPACE', 'E']);
const FIREFOX_MINUS = 173;
const FIREFOX_EQUALS = 61;
const SLOT_KEYS = Object.freeze([
  'ONE',
  'TWO',
  'THREE',
  'FOUR',
  'FIVE',
  'SIX',
  'SEVEN',
  'EIGHT',
  'NINE',
  'ZERO',
  ['MINUS', FIREFOX_MINUS],
  ['PLUS', FIREFOX_EQUALS],
]);

const CONFIRM_KEY = 'ENTER';
const CANCEL_KEY = 'ESC';

const ignore = () => {};

const DISCONNECTED_INPUT = Object.freeze({
  readIntent: () => NO_INTENT,
  onUse: ignore,
  onConfirm: ignore,
  onCancel: ignore,
  onNavigate: ignore,
  onSelectSlot: ignore,
});

export const createKeyboardInput = (scene) => {
  const { keyboard } = scene.input;
  if (!keyboard) return DISCONNECTED_INPUT;

  const onPress = (codes, listener) =>
    codes.forEach((code) => keyboard.addKey(code).on('down', () => listener()));

  const bindings = Object.entries(MOVEMENT_KEYS).map(([command, codes]) => [
    command,
    codes.map((code) => keyboard.addKey(code)),
  ]);

  return {
    onUse: (listener) => onPress(USE_KEYS, listener),
    onConfirm: (listener) => onPress([CONFIRM_KEY], listener),
    onCancel: (listener) => onPress([CANCEL_KEY], listener),
    onNavigate(listener) {
      onPress(MOVEMENT_KEYS.up, () => listener(-1));
      onPress(MOVEMENT_KEYS.down, () => listener(1));
    },
    onSelectSlot: (listener) =>
      SLOT_KEYS.forEach((codes, slot) => onPress([codes].flat(), () => listener(slot))),
    readIntent: () =>
      Object.fromEntries(
        bindings.map(([command, keys]) => [command, keys.some((key) => key.isDown)]),
      ),
  };
};
