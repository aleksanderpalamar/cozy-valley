const MOVEMENT_KEYS = Object.freeze({
  up: ['W', 'UP'],
  down: ['S', 'DOWN'],
  left: ['A', 'LEFT'],
  right: ['D', 'RIGHT'],
});

const NO_INTENT = Object.freeze({ up: false, down: false, left: false, right: false });

export const createKeyboardInput = (scene) => {
  const { keyboard } = scene.input;
  if (!keyboard) return { readIntent: () => NO_INTENT };

  const bindings = Object.entries(MOVEMENT_KEYS).map(([command, codes]) => [
    command,
    codes.map((code) => keyboard.addKey(code)),
  ]);

  return {
    readIntent: () =>
      Object.fromEntries(
        bindings.map(([command, keys]) => [command, keys.some((key) => key.isDown)]),
      ),
  };
};
