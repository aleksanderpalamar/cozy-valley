import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NO_INTENT } from '../src/domain/movement.js';
import { combineInputs } from '../src/input/combineInputs.js';
import { INPUT_EVENTS, createSilentInput } from '../src/input/inputEvents.js';

const createSource = (intent = NO_INTENT) => {
  const listeners = {};
  const source = Object.fromEntries(
    INPUT_EVENTS.map((name) => [name, (listener) => (listeners[name] = listener)]),
  );
  return { source: { ...source, readIntent: () => intent }, listeners };
};

test('teclado e toque chegam às mesmas ações', () => {
  const keyboard = createSource();
  const touch = createSource();
  const input = combineInputs([keyboard.source, touch.source]);
  const heard = [];
  INPUT_EVENTS.forEach((name) => input[name]((detail) => heard.push([name, detail])));

  keyboard.listeners.onSelectSlot(3);
  touch.listeners.onUse();
  assert.deepEqual(heard, [
    ['onSelectSlot', 3],
    ['onUse', undefined],
  ]);
});

test('os movimentos de cada fonte se somam', () => {
  const keyboard = createSource({ ...NO_INTENT, up: true });
  const touch = createSource({ ...NO_INTENT, right: true });
  const input = combineInputs([keyboard.source, touch.source]);

  assert.deepEqual(input.readIntent(), { up: true, down: false, left: false, right: true });
});

test('uma fonte ausente fica em silêncio', () => {
  const silent = createSilentInput();
  assert.deepEqual(silent.readIntent(), NO_INTENT);
  INPUT_EVENTS.forEach((name) => assert.doesNotThrow(() => silent[name](() => {})));
});
