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
