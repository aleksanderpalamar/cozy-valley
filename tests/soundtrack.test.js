import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createMusicSettings } from '../src/audio/musicSettings.js';
import { Cue, GRANDFATHER_MOTIF, SCORE, STEPS_PER_BAR, Voice, notesAt } from '../src/audio/score.js';
import { createSoundtrack } from '../src/audio/soundtrack.js';

const notesOf = (cue, bars = SCORE[cue].bars.length) =>
  Array.from({ length: bars * STEPS_PER_BAR }, (_, step) => notesAt(cue, step)).flat();
const melodyOf = (cue) => notesOf(cue).filter(({ voice }) => voice === Voice.LEAD);
const intervals = (pitches) => pitches.slice(1).map((pitch, index) => pitch - pitches[index]);
const MOTIF = intervals(GRANDFATHER_MOTIF.map(({ pitch }) => pitch));
const sings = (cue, shape) => {
  const found = intervals(melodyOf(cue).map(({ pitch }) => pitch));
  return found.some((_, start) => shape.every((step, index) => found[start + index] === step));
};

const createParam = (value = 0) => {
  const param = { value };
  ['setValueAtTime', 'linearRampToValueAtTime', 'setTargetAtTime', 'exponentialRampToValueAtTime'].forEach(
    (method) => (param[method] = (next) => ((param.value = next), param)),
  );
  param.cancelScheduledValues = () => param;
  return param;
};
const createContext = () => {
  const context = { currentTime: 0, sampleRate: 8000, state: 'running', destination: {}, started: 0, calls: [] };
  const createNode = () => ({
    gain: createParam(1),
    frequency: createParam(),
    detune: createParam(),
    delayTime: createParam(),
    Q: createParam(),
    connect: (target) => target,
    disconnect() {},
    setPeriodicWave() {},
    start: () => (context.started += 1),
    stop() {},
  });
  ['Gain', 'Oscillator', 'BiquadFilter', 'Delay', 'BufferSource'].forEach(
    (name) => (context[`create${name}`] = createNode),
  );
  context.createPeriodicWave = () => ({});
  context.createBuffer = (_channels, length) => ({ getChannelData: () => new Float32Array(length) });
  ['suspend', 'resume'].forEach(
    (name) => (context[name] = async () => void context.calls.push(name)),
  );
  return context;
};

const createStorage = () => {
  const values = new Map();
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
};

const setUp = ({ open = createContext } = {}) => {
  const contexts = [];
  const timers = [];
  const settings = createMusicSettings(createStorage);
  const soundtrack = createSoundtrack({
    settings,
    openContext() {
      const context = open();
      contexts.push(context);
      return context;
    },
    timer: { start: (action) => timers.push(action), stop: () => (timers.length = 0) },
  });
  return { settings, soundtrack, contexts, timers };
};

test('o tema do avô abre as lembranças, fica pela metade na ausência e volta inteiro em casa', () => {
  assert.equal(sings(Cue.MEMORY, MOTIF), true);
  assert.equal(sings(Cue.ABSENCE, MOTIF), false);
  assert.equal(sings(Cue.ABSENCE, MOTIF.slice(0, 2)), true);
  assert.equal(sings(Cue.HOME, MOTIF), true);
});

test('cada momento tem uma cor: ausência sem batida e com silêncio, chegada com calor', () => {
  const voices = (cue) => new Set(notesOf(cue).map(({ voice }) => voice));
  assert.equal(voices(Cue.ABSENCE).has(Voice.BEAT), false);
  assert.equal(voices(Cue.ARRIVAL).has(Voice.BEAT), true);
  const silent = (cue) =>
    SCORE[cue].bars.filter(({ chord, melody }) => chord.length + melody.length === 0).length;
  assert.ok(silent(Cue.ABSENCE) >= 1);
  assert.equal(silent(Cue.ARRIVAL), 0);
});

test('as cenas longas repetem a música, e a chegada em casa termina sozinha', () => {
  const steps = (cue) => SCORE[cue].bars.length * STEPS_PER_BAR;
  assert.deepEqual(notesAt(Cue.MEMORY, steps(Cue.MEMORY)), notesAt(Cue.MEMORY, 0));
  assert.deepEqual(notesAt(Cue.HOME, steps(Cue.HOME)), []);
});

test('sem um gesto da pessoa, nenhum som é aberto', () => {
  const { soundtrack, contexts } = setUp();
  soundtrack.play(Cue.MEMORY);
  assert.equal(contexts.length, 0);
  soundtrack.unlock();
  soundtrack.unlock();
  assert.equal(contexts.length, 1);
  assert.ok(contexts[0].started > 0);
});

test('pausar suspende o som, continuar retoma e encerrar para de tocar', () => {
  const { soundtrack, contexts, timers } = setUp();
  soundtrack.unlock();
  assert.equal(contexts.length, 0);
  soundtrack.play(Cue.MEMORY);
  soundtrack.unlock();
  const [context] = contexts;
  soundtrack.pause();
  soundtrack.unlock();
  assert.deepEqual(context.calls.at(-1), 'suspend');
  soundtrack.resume();
  assert.deepEqual(context.calls.at(-1), 'resume');
  assert.equal(timers.length, 1);
  soundtrack.stop();
  assert.equal(timers.length, 0);
});

test('navegador sem áudio não atrapalha a história', () => {
  const broken = setUp({
    open() {
      throw new Error('sem áudio');
    },
  });
  const missing = setUp({ open: () => null });
  [broken, missing].forEach(({ soundtrack }) => {
    soundtrack.play(Cue.MEMORY);
    assert.doesNotThrow(() => {
      soundtrack.unlock();
      soundtrack.play(Cue.ARRIVAL);
      soundtrack.pause();
      soundtrack.resume();
      soundtrack.stop();
    });
  });
});

test('volume e silêncio são guardados separados, e valores estranhos são ignorados', () => {
  const storage = createStorage();
  const settings = createMusicSettings(() => storage);
  const heard = [];
  settings.onChange((level) => heard.push(level));
  settings.setVolume(8);
  settings.toggleMuted();
  assert.deepEqual([settings.volume, settings.isMuted, settings.level], [8, true, 0]);
  settings.setVolume(99);
  settings.setVolume(NaN);
  assert.equal(settings.volume, 8);
  const reopened = createMusicSettings(() => storage);
  assert.deepEqual([reopened.volume, reopened.isMuted], [8, true]);
  reopened.toggleMuted();
  assert.ok(reopened.level > 0 && reopened.level <= 1);
  assert.equal(heard.length, 2);
});
