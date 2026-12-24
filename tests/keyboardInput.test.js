import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { test } from 'node:test';
import { createKeyboardInput } from '../src/input/keyboardInput.js';

const createFakeScene = () => {
  const keys = new Map();
  const addKey = (code) => {
    if (!keys.has(code)) keys.set(code, new EventEmitter());
    return keys.get(code);
  };
  const press = (code, event) => keys.get(code).emit('down', keys.get(code), event);
  return { scene: { input: { keyboard: { addKey } } }, press };
};

test('o mesmo toque repassado pelo Phaser em um quadro lento vale uma vez só', () => {
  const { scene, press } = createFakeScene();
  const input = createKeyboardInput(scene);
  let pages = 0;
  input.onNextPage(() => {
    pages += 1;
  });
  const first = {};

  press('Q', first);
  press('Q', first);
  press('Q', {});

  assert.equal(pages, 2);
});

test('um toque continua chegando a todas as ações da mesma tecla', () => {
  const { scene, press } = createFakeScene();
  const input = createKeyboardInput(scene);
  const heard = [];
  input.onUse(() => heard.push('usar'));
  input.onUse(() => heard.push('confirmar'));

  press('E', {});

  assert.deepEqual(heard, ['usar', 'confirmar']);
});
