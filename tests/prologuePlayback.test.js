import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LEAVING_MS, OPENING_MS } from '../src/domain/prologue/pacing.js';
import { Phase, advance, skip, startPlayback, tick } from '../src/domain/prologue/playback.js';

const TIMELINE = [{ lineMs: [1000, 2000] }, { lineMs: [500] }];
const at = ({ shot, line, phase }) => [shot, line, phase];
const run = (steps) => steps.reduce((state, ms) => tick(TIMELINE, state, ms), startPlayback());

test('sozinha, a abertura passa por cada texto e cada cena até o fim', () => {
  assert.deepEqual(at(startPlayback()), [0, 0, Phase.OPENING]);
  assert.deepEqual(at(run([OPENING_MS])), [0, 0, Phase.TELLING]);
  assert.deepEqual(at(run([OPENING_MS, 999])), [0, 0, Phase.TELLING]);
  assert.deepEqual(at(run([OPENING_MS, 1000])), [0, 1, Phase.TELLING]);
  assert.deepEqual(at(run([OPENING_MS, 1000, 2000])), [0, 1, Phase.LEAVING]);
  assert.deepEqual(at(run([OPENING_MS, 1000, 2000, LEAVING_MS])), [1, 0, Phase.OPENING]);
  assert.equal(run([60_000]).phase, Phase.ENDED);
  const ended = run([60_000]);
  assert.equal(tick(TIMELINE, ended, 10), ended);
});

test('um quadro demorado dá no mesmo que muitos quadros curtos', () => {
  const total = 3 * OPENING_MS;
  assert.deepEqual(run([total]), run(Array(total / 10).fill(10)));
});

test('avançar mostra o próximo texto e, no último, segue para a próxima cena', () => {
  const step = (state) => advance(TIMELINE, state);
  const first = step(startPlayback());
  assert.deepEqual(at(first), [0, 0, Phase.TELLING]);
  assert.deepEqual(at(step(first)), [0, 1, Phase.TELLING]);
  const leaving = step(step(first));
  assert.deepEqual(at(leaving), [0, 1, Phase.LEAVING]);
  assert.equal(step(leaving), leaving);
});

test('pular termina de onde estiver, e terminar é definitivo', () => {
  const ended = skip(run([OPENING_MS, 100]));
  assert.equal(ended.phase, Phase.ENDED);
  assert.equal(skip(ended), ended);
  assert.equal(advance(TIMELINE, ended), ended);
});
