import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readChord } from '../src/music/chords.js';
import { readBars, readLine } from '../src/music/notation.js';

test('a notação lê altura, duração, pausa, ponto e repetição', () => {
  assert.deepEqual(readLine('A4q rq C5e. B4s'), {
    ticks: 24,
    notes: [
      { at: 0, pitch: 69, ticks: 8 },
      { at: 16, pitch: 72, ticks: 6 },
      { at: 22, pitch: 71, ticks: 2 },
    ],
  });
  assert.deepEqual(
    readLine('(E5s Bb4s)*2 F##5e').notes.map(({ pitch }) => pitch),
    [76, 70, 76, 70, 79],
  );
  assert.equal(readLine('C5e*3').notes.length, 3);
});

test('a ligadura une a nota que atravessa a barra', () => {
  assert.deepEqual(readLine('A5h.~ | A5q F#5h').notes, [
    { at: 0, pitch: 81, ticks: 32 },
    { at: 32, pitch: 78, ticks: 16 },
  ]);
});

test('cada compasso pode ser medido', () => {
  assert.deepEqual(readBars('C4w | C4h rh | C4q*3').map(({ ticks }) => ticks), [32, 32, 24]);
});

test('uma nota mal escrita é recusada', () => {
  assert.throws(() => readLine('H4q'), /H4q/);
});

test('as cifras viram notas a partir do registro pedido, da mais grave à mais aguda', () => {
  assert.deepEqual(readChord('E', 52), [52, 56, 59]);
  assert.deepEqual(readChord('G#dim7', 60), [62, 65, 68, 71]);
  assert.deepEqual(readChord('Bb7', 55), [56, 58, 62, 65]);
  assert.throws(() => readChord('Xm', 60), /Xm/);
});
