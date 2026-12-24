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
const BAG_KEYS = Object.freeze(['I', 'B']);
const NEXT_PAGE_KEY = 'Q';

const ignore = () => {};

const DISCONNECTED_INPUT = Object.freeze({
  readIntent: () => NO_INTENT,
  onUse: ignore,
  onConfirm: ignore,
  onCancel: ignore,
  onNavigate: ignore,
  onTurn: ignore,
  onBag: ignore,
  onNextPage: ignore,
  onSelectSlot: ignore,
});

const createOnceHandler = (listener) => {
  const handledEvents = new WeakSet();
  return (_key, event) => {
    if (handledEvents.has(event)) return;
    handledEvents.add(event);
    listener();
  };
};

export const createKeyboardInput = (scene) => {
  const { keyboard } = scene.input;
  if (!keyboard) return DISCONNECTED_INPUT;

  const onPress = (codes, listener) => {
    const handleOnce = createOnceHandler(listener);
    codes.forEach((code) => keyboard.addKey(code).on('down', handleOnce));
  };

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
    onTurn(listener) {
      onPress(MOVEMENT_KEYS.left, () => listener(-1));
      onPress(MOVEMENT_KEYS.right, () => listener(1));
    },
    onBag: (listener) => onPress(BAG_KEYS, listener),
    onNextPage: (listener) => onPress([NEXT_PAGE_KEY], listener),
    onSelectSlot: (listener) =>
      SLOT_KEYS.forEach((codes, slot) => onPress([codes].flat(), () => listener(slot))),
    readIntent: () =>
      Object.fromEntries(
        bindings.map(([command, keys]) => [command, keys.some((key) => key.isDown)]),
      ),
  };
};
