import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CAVE_LEVELS } from '../src/domain/cave/caveLevels.js';
import { capacityOf, weighSlots } from '../src/domain/load.js';
import { captureSaveData, restoreGameState } from '../src/saves/saveData.js';
import { findSaveIssues } from '../src/saves/saveSchema.js';
import { mine } from './support/miningPlay.js';
import { OPERATIONS, createChooser, createRandom, createWealthyState } from './support/randomPlay.js';

const SEEDS = [3, 11, 58];
const STEPS = 1200;
const { sell, craft, store, study, build, investigate, wait, sleep } = OPERATIONS;
const VISIT = Object.freeze({ mine, mineMore: mine, sell, craft, store, study, build, investigate, wait, sleep });

test('visitas longas à gruta nunca quebram a partida, a carga ou os depósitos', () => {
  const mined = new Set();
  SEEDS.forEach((seed) => {
    const chooser = createChooser(createRandom(seed));
    let state = createWealthyState();
    for (let step = 0; step < STEPS; step += 1) {
      const name = chooser.any(Object.keys(VISIT));
      const result = VISIT[name](state, chooser);
      if (!result.ok) continue;
      if (result.prop) mined.add(result.prop.type);
      const limit = Math.max(capacityOf(state), weighSlots(state.inventory));
      state = result.state;
      assert.ok(weighSlots(state.inventory) <= limit, name);
      assert.deepEqual(findSaveIssues(captureSaveData(state)), [], `${name} com a semente ${seed}`);
    }
    const data = JSON.parse(JSON.stringify(captureSaveData(state)));
    assert.deepEqual(captureSaveData(restoreGameState(data)), captureSaveData(state));
  });
  assert.ok(mined.size >= 8, [...mined].join());
  assert.equal(CAVE_LEVELS.length, 5);
});
