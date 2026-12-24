const MOVEMENT_KEYS = Object.freeze({
  up: ['W', 'UP'],
  down: ['S', 'DOWN'],
  left: ['A', 'LEFT'],
  right: ['D', 'RIGHT'],
});

const USE_KEYS = Object.freeze(['SPACE', 'E']);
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
]);

const NO_INTENT = Object.freeze({ up: false, down: false, left: false, right: false });

export const createKeyboardInput = (scene) => {
  const { keyboard } = scene.input;
  if (!keyboard) {
    return { readIntent: () => NO_INTENT, onUse: () => {}, onSelectSlot: () => {} };
  }

  const bindings = Object.entries(MOVEMENT_KEYS).map(([command, codes]) => [
    command,
    codes.map((code) => keyboard.addKey(code)),
  ]);

  return {
    onUse: (listener) =>
      USE_KEYS.forEach((code) => keyboard.addKey(code).on('down', () => listener())),
    onSelectSlot: (listener) =>
      SLOT_KEYS.forEach((code, slot) => keyboard.addKey(code).on('down', () => listener(slot))),
    readIntent: () =>
      Object.fromEntries(
        bindings.map(([command, keys]) => [command, keys.some((key) => key.isDown)]),
      ),
  };
};
