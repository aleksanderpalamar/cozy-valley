import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createAudioSettings } from '../src/audio/audioSettings.js';
import { createFakeStorage } from './support/fakeAudio.js';

test('música, efeitos e ambiente têm volumes independentes e guardados', () => {
  const storage = createFakeStorage();
  const settings = createAudioSettings(() => storage);
  settings.music.setVolume(3);
  settings.effects.setVolume(9);
  settings.ambience.setVolume(0);
  settings.music.toggleMuted();
  const reopened = createAudioSettings(() => storage);
  assert.deepEqual(
    [reopened.music.volume, reopened.effects.volume, reopened.ambience.volume],
    [3, 9, 0],
  );
  assert.equal(reopened.music.level, 0);
  assert.ok(reopened.effects.level > 0);
  assert.equal(reopened.ambience.level, 0);
});

test('qualquer mudança avisa quem escuta, e valores estranhos são ignorados', () => {
  const settings = createAudioSettings(createFakeStorage);
  let changes = 0;
  const stop = settings.onChange(() => (changes += 1));
  settings.music.setVolume(2);
  settings.effects.setVolume(2);
  settings.ambience.setVolume(2);
  settings.ambience.setVolume(42);
  assert.equal(changes, 3);
  stop();
  settings.music.toggleMuted();
  assert.equal(changes, 3);
});

test('sem armazenamento, os volumes valem só nesta visita', () => {
  const settings = createAudioSettings(() => {
    throw new Error('bloqueado');
  });
  settings.effects.setVolume(1);
  assert.equal(settings.effects.volume, 1);
});

test('cada grupo pode ser calado sozinho, e a escolha fica guardada', () => {
  const storage = createFakeStorage();
  const settings = createAudioSettings(() => storage);
  settings.effects.toggleMuted();
  const reopened = createAudioSettings(() => storage);
  assert.deepEqual(
    [reopened.music, reopened.ambience, reopened.effects].map(({ level }) => level > 0),
    [true, true, false],
  );
  assert.equal(reopened.effects.volume, settings.effects.volume);
});

test('o volume geral começa cheio, vale para todos e avisa quem escuta', () => {
  const settings = createAudioSettings(createFakeStorage);
  const before = settings.music.level;
  const heard = [];
  assert.equal(settings.master.level, 1);
  settings.music.onChange((level) => heard.push(level));
  settings.master.setVolume(5);
  assert.deepEqual(heard, [before * settings.master.level]);
  settings.master.toggleMuted();
  [settings.music, settings.ambience, settings.effects].forEach(({ level }) => assert.equal(level, 0));
});
