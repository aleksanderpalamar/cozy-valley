import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Track } from '../src/domain/soundscape/seasonalTrack.js';
import { NatureCall, SoundCue } from '../src/domain/soundscape/soundCues.js';
import { sceneOf, setUp, settle } from './support/valleyAudioScenario.js';

test('num lugar sem trilha, a música para e o ambiente e os efeitos continuam', async () => {
  const { audio, contexts, timers, run } = setUp();
  audio.unlock();
  audio.follow(sceneOf(Track.SPRING_DAY));
  run(3);
  audio.follow(sceneOf(null));
  run(8);
  await settle();
  const [context] = contexts;
  assert.equal(context.state, 'running');
  assert.equal(timers.length, 1);
  const before = context.started;
  audio.play({ cue: SoundCue.STEP_GRASS });
  const stepped = context.started;
  audio.playNature({ cue: NatureCall.SONGBIRD, level: 0.5, pan: 0 });
  assert.ok(stepped > before);
  assert.ok(context.started > stepped);
});

test('abrir a partida num lugar sem trilha já liga o som', async () => {
  const { audio, contexts, opened } = setUp();
  audio.unlock();
  audio.follow(sceneOf(null));
  await settle();
  assert.equal(contexts.length, 1);
  assert.equal(contexts[0].state, 'running');
  assert.deepEqual(opened, []);
  const before = contexts[0].started;
  audio.playNature({ cue: NatureCall.DRIP, level: 0.5, pan: 0 });
  assert.ok(contexts[0].started > before);
});
