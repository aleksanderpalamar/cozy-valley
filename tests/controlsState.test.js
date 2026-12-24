import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ControlsMode, createControlsPreference } from '../src/controls/controlsPreference.js';
import { InputKind, createControlsState } from '../src/controls/controlsState.js';

const createStorage = (initial = {}) => {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
};

const setUp = ({ isTouchFirst = false, storage = createStorage() } = {}) => {
  const preference = createControlsPreference(() => storage);
  const state = createControlsState({ preference, isTouchFirst });
  const changes = [];
  state.onChange(() => changes.push(state.isTouch));
  return { state, changes, storage };
};

test('celulares e tablets começam com os controles de toque; desktops, sem eles', () => {
  assert.equal(setUp({ isTouchFirst: true }).state.isTouch, true);
  assert.equal(setUp({ isTouchFirst: false }).state.isTouch, false);
});

test('um aparelho híbrido acompanha a última entrada usada', () => {
  const { state, changes } = setUp();
  state.noteInput(InputKind.TOUCH);
  state.noteInput(InputKind.TOUCH);
  state.noteInput(InputKind.KEYBOARD);
  state.noteInput(InputKind.TOUCH);
  state.noteInput(InputKind.MOUSE);

  assert.deepEqual(changes, [true, false, true, false]);
});

test('um teclado ligado ao celular não esconde os controles', () => {
  const { state, changes } = setUp({ isTouchFirst: true });
  state.noteInput(InputKind.KEYBOARD);

  assert.equal(state.isTouch, true);
  assert.deepEqual(changes, []);
});

test('a escolha manual vence a detecção e volta na próxima visita', () => {
  const { state, storage } = setUp({ isTouchFirst: true });
  state.setMode(ControlsMode.KEYS);
  state.noteInput(InputKind.TOUCH);
  assert.equal(state.isTouch, false);

  const later = setUp({ isTouchFirst: true, storage }).state;
  assert.equal(later.mode, ControlsMode.KEYS);
  assert.equal(later.isTouch, false);

  later.setMode(ControlsMode.AUTO);
  assert.equal(later.isTouch, true);
});

test('preferência estranha ou armazenamento bloqueado caem no automático', () => {
  const broken = createControlsPreference(() => {
    throw new Error('bloqueado');
  });
  assert.equal(broken.read(), ControlsMode.AUTO);
  assert.doesNotThrow(() => broken.write(ControlsMode.TOUCH));

  const strange = createStorage({ 'cozy-valley/controls': 'toString' });
  assert.equal(createControlsPreference(() => strange).read(), ControlsMode.AUTO);
});
