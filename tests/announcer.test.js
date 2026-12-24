import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createAnnouncer } from '../src/scenes/announcer.js';

const setUp = () => {
  const screen = { message: null };
  const timers = [];
  const clock = {
    delayedCall(durationMs, callback) {
      const timer = { durationMs, callback, active: true, remove: () => (timer.active = false) };
      timers.push(timer);
      return timer;
    },
  };
  const status = {
    show: (message) => (screen.message = message),
    hide: () => (screen.message = null),
  };
  return { announcer: createAnnouncer(clock, status), screen, timers };
};

test('mostra a mensagem e a esconde ao fim do prazo', () => {
  const { announcer, screen, timers } = setUp();
  announcer.announce('Olá', 500);
  assert.equal(screen.message, 'Olá');
  assert.equal(timers[0].durationMs, 500);

  timers[0].callback();
  assert.equal(screen.message, null);
});

test('uma mensagem nova cancela o prazo da anterior', () => {
  const { announcer, timers } = setUp();
  announcer.announce('Primeira', 500);
  announcer.announce('Segunda', 500);

  assert.deepEqual(timers.map(({ active }) => active), [false, true]);
});

test('limpar esconde a mensagem na hora e cancela o prazo', () => {
  const { announcer, screen, timers } = setUp();
  announcer.announce('Erro', 500);
  announcer.clear();

  assert.equal(screen.message, null);
  assert.equal(timers[0].active, false);
});
