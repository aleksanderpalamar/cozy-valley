import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameStore } from '../src/gameStore.js';

test('atualiza só os campos informados e avisa com o estado anterior', () => {
  const store = createGameStore({ coins: 1, plots: 'a' });
  const seen = [];
  store.subscribe((state, previous) => seen.push([state, previous]));
  store.update({ coins: 2 });

  assert.deepEqual(store.state, { coins: 2, plots: 'a' });
  assert.deepEqual(seen, [[{ coins: 2, plots: 'a' }, { coins: 1, plots: 'a' }]]);
});

test('cancelar a inscrição interrompe os avisos', () => {
  const store = createGameStore({ coins: 1 });
  const seen = [];
  const unsubscribe = store.subscribe((state) => seen.push(state.coins));
  store.update({ coins: 2 });
  unsubscribe();
  store.update({ coins: 3 });

  assert.deepEqual(seen, [2]);
});
