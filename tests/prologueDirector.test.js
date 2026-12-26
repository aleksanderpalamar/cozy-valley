import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Cue } from '../src/audio/score.js';
import { createGameState } from '../src/domain/gameState.js';
import { createProtagonist } from '../src/domain/protagonist/protagonist.js';
import { PrologueStatus } from '../src/domain/prologue/prologueStatus.js';
import { SHOTS } from '../src/domain/prologue/script.js';
import { createGameStore } from '../src/gameStore.js';
import { createDirector } from '../src/prologue/director.js';

const setUp = () => {
  const store = createGameStore(createGameState({ protagonist: createProtagonist({ name: 'Lua' }) }));
  const seen = { captions: [], tones: [], cues: [], log: [] };
  const view = {
    open: () => seen.log.push('abre'),
    close: () => seen.log.push('fecha'),
    showCaption: (text) => seen.captions.push(text),
    showTone: (tone) => seen.tones.push(tone),
    showPaused: (isPaused) => seen.log.push(isPaused ? 'pausada' : 'seguindo'),
  };
  const soundtrack = {
    play: (cue) => seen.cues.push(cue),
    pause: () => seen.log.push('som pausado'),
    resume: () => seen.log.push('som seguindo'),
    stop: () => seen.log.push('som encerrado'),
  };
  const director = createDirector({ store, view, soundtrack });
  const finish = () => {
    while (director.isPlaying) director.tick(400);
  };
  return { store, seen, director, finish };
};

test('a abertura mostra todos os textos com o nome escolhido e só então se dá por vista', () => {
  const { store, seen, director, finish } = setUp();
  director.begin();
  assert.equal(store.state.prologue, PrologueStatus.PENDING);
  finish();
  const shown = seen.captions.filter((text) => text !== '');
  assert.equal(shown.length, SHOTS.flatMap(({ lines }) => lines).length);
  assert.ok(shown.some((text) => text.includes('Lua')));
  assert.equal(store.state.prologue, PrologueStatus.DONE);
  assert.deepEqual([seen.log[0], ...seen.log.slice(-2)], ['abre', 'som encerrado', 'fecha']);
});

test('a música muda junto com as cenas', () => {
  const { seen, director, finish } = setUp();
  director.begin();
  assert.deepEqual(seen.cues, [Cue.MEMORY]);
  finish();
  assert.deepEqual(seen.cues, [Cue.MEMORY, Cue.ABSENCE, Cue.ARRIVAL, Cue.HOME]);
  assert.deepEqual(seen.tones, SHOTS.map(({ tone }) => tone));
});

test('o prólogo não mexe em mais nada da partida', () => {
  const { store, director, finish } = setUp();
  const { prologue, ...before } = store.state;
  director.begin();
  finish();
  const { prologue: _, ...after } = store.state;
  assert.deepEqual(after, before);
});

test('em pausa o tempo, os textos e o som param, e tudo volta de onde estava', () => {
  const { seen, director } = setUp();
  director.begin();
  director.tick(1200);
  const count = seen.captions.length;
  director.togglePause();
  director.tick(60_000);
  director.advance();
  assert.equal(seen.captions.length, count);
  assert.equal(director.isPaused, true);
  director.togglePause();
  director.advance();
  assert.equal(seen.captions.length, count + 1);
  assert.deepEqual(seen.log.slice(1), ['pausada', 'som pausado', 'seguindo', 'som seguindo']);
});

test('pausar por sair da aba não retoma sozinho nem alterna', () => {
  const { director } = setUp();
  director.pause();
  assert.equal(director.isPaused, false);
  director.begin();
  director.pause();
  director.pause();
  assert.equal(director.isPaused, true);
});

test('pular encerra na hora, até em pausa, e conta como vista', () => {
  const { store, director, seen } = setUp();
  director.begin();
  director.togglePause();
  director.skip();
  assert.equal(director.isPlaying, false);
  assert.equal(store.state.prologue, PrologueStatus.DONE);
  assert.equal(seen.log.at(-1), 'fecha');
  director.skip();
  assert.equal(seen.log.filter((entry) => entry === 'fecha').length, 1);
});

test('rever a abertura não muda a partida em nada', () => {
  const { store, director, finish } = setUp();
  director.begin();
  director.skip();
  const before = store.state;
  director.begin();
  finish();
  assert.equal(store.state, before);
});
