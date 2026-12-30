import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dropSlots } from '../src/domain/drops.js';
import { createSaveCodec } from '../src/saves/saveCodec.js';
import { captureSaveData, restoreGameState } from '../src/saves/saveData.js';
import { SAVE_MIGRATIONS, SAVE_VERSION } from '../src/saves/saveMigrations.js';
import { isValidSaveData } from '../src/saves/saveSchema.js';
import { createAdvancedState } from './support/saveFixtures.js';

const viaJson = (value) => JSON.parse(JSON.stringify(value));
const codec = createSaveCodec();
const littered = () =>
  dropSlots(createAdvancedState(), [{ index: 0, quantity: 1 }, { index: 2, quantity: 3 }], [{ x: 40, y: 52.5 }, { x: 52, y: 52 }]).state;

test('uma partida antiga começa sem nada no chão e não perde nada', () => {
  assert.ok(SAVE_VERSION >= 32);
  const { drops, ...old } = viaJson(captureSaveData(createAdvancedState()));
  assert.deepEqual(drops, []);
  const moved = SAVE_MIGRATIONS[31](old);
  assert.deepEqual(moved, { ...old, drops: [] });
  assert.equal(isValidSaveData(moved), true);
});

test('o que está no chão continua lá depois de salvar e abrir', () => {
  const state = littered();
  const save = viaJson(codec.seal({ data: captureSaveData(state), revision: 1, savedAt: 5 }));
  const opened = codec.open(save);
  assert.equal(opened.ok, true);
  assert.deepEqual(restoreGameState(opened.save.data).drops, state.drops);
});

test('registros impossíveis e ferramentas repetidas são recusados', () => {
  const data = viaJson(captureSaveData(littered()));
  const [tool, seeds] = data.drops;
  assert.equal(isValidSaveData(data), true);
  [
    null, [null], [{ ...seeds, slot: null }], [{ ...seeds, x: null }], [{ ...seeds, y: -1 }],
    [{ ...seeds, remainingMs: -5 }], [{ ...seeds, regionId: 'lua' }], [{ ...seeds, dropId: 7 }],
    [{ ...seeds, buildingId: 3 }], [seeds, seeds], [tool, { ...tool, dropId: 'd9' }],
  ].forEach((drops) => assert.equal(isValidSaveData({ ...data, drops }), false, JSON.stringify(drops)));
});
