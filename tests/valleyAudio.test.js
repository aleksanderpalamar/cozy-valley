import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createAudioSettings } from '../src/audio/audioSettings.js';
import { Mood } from '../src/audio/valley/mood.js';
import { createValleyAudio } from '../src/audio/valley/valleyAudio.js';
import { NatureCall, SoundCue } from '../src/domain/soundscape/soundCues.js';
import { SILENT_SOUNDSCAPE } from '../src/domain/soundscape/soundscape.js';
import { Track } from '../src/domain/soundscape/seasonalTrack.js';
import { openSong } from '../src/music/songbook.js';
import { createFakeContext, createFakeStorage } from './support/fakeAudio.js';

const sceneOf = (track, changes = {}) => ({ track, mood: Mood.EXPLORING, soundscape: SILENT_SOUNDSCAPE, ...changes });
const settle = () => new Promise((resolve) => setImmediate(resolve));

const setUp = ({ open = createFakeContext } = {}) => {
  const contexts = [];
  const timers = [];
  const opened = [];
  const settings = createAudioSettings(createFakeStorage);
  const audio = createValleyAudio({
    settings,
    openContext() {
      const context = open();
      contexts.push(context);
      return context;
    },
    timer: { start: (action) => timers.push(action), stop: () => (timers.length = 0) },
    openSong(track) {
      opened.push(track);
      return openSong(track);
    },
  });
  const run = (seconds) => {
    const [context] = contexts;
    const end = context.currentTime + seconds;
    for (let now = context.currentTime; now < end; now += 0.1) {
      context.advanceTo(now);
      timers.forEach((action) => action());
    }
  };
  return { audio, settings, contexts, timers, opened, run };
};

test('sem um gesto da pessoa nada é aberto, e depois dele há um contexto só', () => {
  const { audio, contexts, timers } = setUp();
  audio.follow(sceneOf(Track.SPRING_DAY));
  assert.equal(contexts.length, 0);
  audio.unlock();
  audio.unlock();
  assert.equal(contexts.length, 1);
  assert.equal(timers.length, 1);
});

test('no menu inicial, um gesto não abre som', () => {
  const { audio, contexts } = setUp();
  audio.unlock();
  assert.equal(contexts.length, 0);
});

test('seguir a mesma faixa por mapas e conversas não a reinicia', () => {
  const { audio, opened, run } = setUp();
  audio.unlock();
  audio.follow(sceneOf(Track.SPRING_DAY));
  run(3);
  audio.follow(sceneOf(Track.SPRING_DAY, { mood: Mood.TELLING }));
  audio.follow(sceneOf(Track.SPRING_DAY, { soundscape: { ...SILENT_SOUNDSCAPE, pulse: 0.8 } }));
  audio.follow(sceneOf(Track.SPRING_DAY));
  assert.deepEqual(opened, [Track.SPRING_DAY]);
});

test('a faixa nova só começa depois que a anterior silencia', () => {
  const { audio, contexts, opened, run } = setUp();
  audio.unlock();
  audio.follow(sceneOf(Track.SPRING_DAY));
  run(6);
  const [context] = contexts;
  const changedAt = context.currentTime;
  audio.follow(sceneOf(Track.SPRING_NIGHT));
  const isNote = ({ node, when }) => when > changedAt + 0.5 && node.endsAt - when < 60;
  run(1.5);
  assert.deepEqual(context.sources.filter(isNote), []);
  run(4);
  assert.ok(context.sources.some(isNote));
  assert.deepEqual(opened, [Track.SPRING_DAY, Track.SPRING_NIGHT]);
});

test('a música dá a volta sem parar e sem acumular fontes', () => {
  const { audio, contexts, run } = setUp();
  audio.unlock();
  audio.follow(sceneOf(Track.WINTER_NIGHT));
  run(5);
  const early = contexts[0].sources.length;
  const { ticks, secondsPerTick } = openSong(Track.WINTER_NIGHT);
  run(ticks * secondsPerTick * 2);
  assert.ok(contexts[0].sources.length > 1);
  assert.ok(contexts[0].sources.length < early + 20);
});

test('um atraso grande não despeja as notas perdidas de uma vez', () => {
  const { audio, contexts, timers, run } = setUp();
  audio.unlock();
  audio.follow(sceneOf(Track.SUMMER_DAY));
  run(3);
  const [context] = contexts;
  context.advanceTo(context.currentTime + 20);
  const before = context.started;
  timers.forEach((action) => action());
  assert.ok(context.started - before < 40);
});

test('esconder a aba suspende, voltar retoma, sempre no mesmo contexto', async () => {
  const { audio, contexts, timers, opened } = setUp();
  audio.unlock();
  audio.follow(sceneOf(Track.AUTUMN_DAY));
  audio.setVisible(false);
  await settle();
  assert.equal(contexts[0].state, 'suspended');
  assert.equal(timers.length, 0);
  audio.unlock();
  assert.equal(timers.length, 0);
  audio.setVisible(true);
  await settle();
  assert.equal(contexts[0].state, 'running');
  assert.equal(timers.length, 1);
  assert.equal(contexts.length, 1);
  assert.deepEqual(opened, [Track.AUTUMN_DAY]);
});

test('sair e voltar num piscar não deixa o som preso no silêncio', async () => {
  const { audio, contexts, timers } = setUp();
  audio.unlock();
  audio.follow(sceneOf(Track.AUTUMN_DAY));
  const [context] = contexts;
  context.suspend = async () => {
    await settle();
    context.state = 'suspended';
  };
  audio.setVisible(false);
  audio.setVisible(true);
  await settle();
  await settle();
  assert.equal(context.state, 'running');
  assert.equal(timers.length, 1);
});

test('depois de uma ligação no celular, o próximo toque recupera o som', async () => {
  const { audio, contexts } = setUp();
  audio.unlock();
  audio.follow(sceneOf(Track.AUTUMN_DAY));
  contexts[0].state = 'interrupted';
  audio.unlock();
  await settle();
  assert.equal(contexts[0].state, 'running');
  assert.equal(contexts.length, 1);
});

test('sair da partida silencia e descansa o áudio', async () => {
  const { audio, contexts, timers, run } = setUp();
  audio.unlock();
  audio.follow(sceneOf(Track.AUTUMN_DAY));
  run(3);
  audio.follow(sceneOf(null, { mood: Mood.SILENT }));
  run(6);
  await settle();
  assert.equal(contexts[0].state, 'suspended');
  assert.equal(timers.length, 0);
});

test('com a música muda, o tempo da faixa segue sem criar notas', () => {
  const { audio, settings, contexts, run } = setUp();
  audio.unlock();
  settings.music.toggleMuted();
  audio.follow(sceneOf(Track.AUTUMN_DAY));
  const before = contexts[0].started;
  run(4);
  assert.equal(contexts[0].started, before);
  settings.music.toggleMuted();
  run(4);
  assert.ok(contexts[0].started > before);
});

test('os efeitos só soam durante a partida e com volume', () => {
  const { audio, settings, contexts } = setUp();
  audio.play({ cue: SoundCue.PICKUP });
  audio.unlock();
  audio.follow(sceneOf(Track.AUTUMN_DAY));
  const [context] = contexts;
  Object.values(SoundCue).forEach((cue) => {
    context.advanceTo(context.currentTime + 5);
    const before = context.started;
    audio.play({ cue });
    assert.ok(context.started > before, cue);
  });
  settings.effects.setVolume(0);
  const before = context.started;
  audio.play({ cue: SoundCue.TILL });
  assert.equal(context.started, before);
});

test('a natureza segue o volume do ambiente, e não o dos efeitos', () => {
  const { audio, settings, contexts } = setUp();
  audio.unlock();
  audio.follow(sceneOf(Track.AUTUMN_DAY));
  const [context] = contexts;
  settings.effects.setVolume(0);
  Object.values(NatureCall).forEach((cue) => {
    context.advanceTo(context.currentTime + 5);
    const before = context.started;
    audio.playNature({ cue, level: 0.5, pan: -0.3 });
    assert.ok(context.started > before, cue);
  });
  settings.ambience.toggleMuted();
  const before = context.started;
  audio.playNature({ cue: NatureCall.OWL, level: 1, pan: 0 });
  assert.equal(context.started, before);
});

test('com o áudio interrompido, nenhum som se acumula para depois', () => {
  const { audio, contexts } = setUp();
  audio.unlock();
  audio.follow(sceneOf(Track.AUTUMN_DAY));
  const [context] = contexts;
  context.state = 'interrupted';
  const before = context.started;
  audio.play({ cue: SoundCue.TILL });
  audio.playNature({ cue: NatureCall.OWL });
  assert.equal(context.started, before);
});

test('muitos sons juntos respeitam o limite, e os nós se desfazem no fim', () => {
  const { audio, contexts, run } = setUp();
  audio.unlock();
  audio.follow(sceneOf(Track.WINTER_NIGHT));
  run(3);
  const [context] = contexts;
  const resting = context.sources.length;
  Object.values(NatureCall).forEach((cue) => audio.playNature({ cue }));
  const crowded = context.started;
  Object.values(NatureCall).forEach((cue) => audio.playNature({ cue }));
  assert.equal(context.started, crowded);
  audio.play({ cue: SoundCue.TILL });
  assert.ok(context.started > crowded);
  run(60);
  assert.ok(context.sources.length < resting + 20);
});

test('sem áudio no navegador, ou com áudio quebrado, o jogo segue', async () => {
  const openings = [
    () => null,
    () => {
      throw new Error('sem áudio');
    },
    () => ({
      ...createFakeContext(),
      createPeriodicWave() {
        throw new Error('sem ondas');
      },
    }),
    () => ({ ...createFakeContext(), state: 'suspended', resume: () => Promise.reject(new Error('negado')) }),
  ];
  for (const open of openings) {
    const { audio } = setUp({ open });
    assert.doesNotThrow(() => {
      audio.unlock();
      audio.follow(sceneOf(Track.SPRING_DAY));
      audio.play({ cue: SoundCue.STEP_GRASS });
      audio.setVisible(false);
      audio.setVisible(true);
      audio.follow(sceneOf(null));
    });
    await settle();
  }
});
