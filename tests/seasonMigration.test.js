import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { dateOf } from '../src/domain/time/calendar.js';
import { passTime } from '../src/domain/time/passTime.js';
import { GAME_HOUR } from '../src/domain/time/timeConfig.js';
import { createSaveCodec } from '../src/saves/saveCodec.js';
import { captureSaveData, restoreGameState } from '../src/saves/saveData.js';
import { createAdvancedState } from './support/saveFixtures.js';

test('um save da versão 9 acorda no primeiro dia de primavera, com tudo no lugar', () => {
  const { calendar, climate, protagonist: _, wilds: oldGround, ...data } = captureSaveData({
    ...createAdvancedState(),
    clock: { day: 97, minutes: 700.5 },
  });
  const codec = createSaveCodec({ version: 9, migrations: {}, findIssues: () => [] });
  const raw = JSON.parse(JSON.stringify(codec.seal({ data, revision: 4, savedAt: 7 })));
  const [first, second] = [createSaveCodec().open(raw), createSaveCodec().open(raw)];
  assert.equal(first.ok, true);
  assert.deepEqual(first.save.data.climate, second.save.data.climate);
  const { calendar: opened, climate: weather, protagonist: __, wilds: ground, ...kept } = first.save.data;
  assert.deepEqual(kept, JSON.parse(JSON.stringify(data)));
  assert.deepEqual(dateOf(opened, 97), { season: 'spring', seasonDay: 1, year: 1 });
  assert.deepEqual([weather.today.day, weather.tomorrow.day], [97, 98]);
});

test('salvar no meio da estação devolve o mesmo dia, o mesmo tempo e a mesma previsão', () => {
  const state = passTime(createGameState({ seed: 4_000_000_000 }), 61.3 * 24 * GAME_HOUR);
  const restored = restoreGameState(JSON.parse(JSON.stringify(captureSaveData(state))));
  assert.deepEqual([restored.calendar, restored.climate], [state.calendar, state.climate]);
  assert.deepEqual(passTime(restored, 90 * GAME_HOUR).climate, passTime(state, 90 * GAME_HOUR).climate);
});
