import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createAnnouncer } from '../src/scenes/announcer.js';

const setUp = () => {
  let timers = [];
  const screen = { text: null };
  const clock = {
    delayedCall(durationMs, callback) {
      const timer = { durationMs, callback, remove: () => (timers = timers.filter((item) => item !== timer)) };
      timers.push(timer);
      return timer;
    },
  };
  const status = { show: (text) => (screen.text = text), hide: () => (screen.text = null) };
  const expire = () => {
    const [timer] = timers;
    timer.remove();
    timer.callback();
  };
  return { announcer: createAnnouncer(clock, status), screen, expire, count: () => timers.length };
};

test('uma mensagem comum aparece, some no tempo dela e pode ser retirada', () => {
  const { announcer, screen, expire } = setUp();
  announcer.announce('oi', 10);
  assert.equal(announcer.isShowing, true);
  expire();
  assert.deepEqual([screen.text, announcer.isShowing], [null, false]);
  announcer.announce('oi', 10);
  announcer.clear();
  assert.deepEqual([screen.text, announcer.isShowing], [null, false]);
});

test('um recado espera a mensagem atual e aparece uma vez só', () => {
  const { announcer, screen, expire, count } = setUp();
  announcer.announce('+4 Madeira', 10);
  announcer.notify('machado gasto', 20);
  assert.equal(screen.text, '+4 Madeira');
  expire();
  assert.equal(screen.text, 'machado gasto');
  expire();
  assert.deepEqual([screen.text, announcer.isShowing, count()], [null, false, 0]);
});

test('agir depressa não apaga o recado antes de ele ser lido', () => {
  const { announcer, screen, expire, count } = setUp();
  announcer.notify('enxada gasta', 20);
  announcer.clear();
  assert.equal(screen.text, 'enxada gasta');
  announcer.announce('já está arada', 10);
  assert.equal(screen.text, 'já está arada');
  announcer.clear();
  assert.equal(screen.text, 'enxada gasta');
  assert.equal(count(), 1);
  expire();
  assert.equal(screen.text, null);
});

test('um recado novo toma o lugar do que está na tela', () => {
  const { announcer, screen, expire, count } = setUp();
  announcer.notify('enxada gasta', 20);
  announcer.clear();
  announcer.notify('enxada quebrou', 20);
  assert.equal(screen.text, 'enxada quebrou');
  assert.equal(count(), 1);
  expire();
  assert.equal(screen.text, null);
});
