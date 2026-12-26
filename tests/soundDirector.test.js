import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Mood } from '../src/audio/valley/mood.js';
import { createSoundEvents } from '../src/audio/soundEvents.js';
import { createSoundDirector } from '../src/audio/valley/soundDirector.js';
import { createGameState } from '../src/domain/gameState.js';
import { SoundCue } from '../src/domain/soundscape/soundCues.js';
import { Track } from '../src/domain/soundscape/seasonalTrack.js';
import { SEASON_DAYS } from '../src/domain/time/calendar.js';
import { atTime } from '../src/domain/time/timeConfig.js';
import { createGameStore } from '../src/gameStore.js';

const setUp = () => {
  const store = createGameStore(createGameState());
  const scenes = [];
  const cues = [];
  const place = { mood: Mood.SILENT };
  const nature = [];
  const time = { now: 0 };
  const events = createSoundEvents();
  const audio = {
    follow: (scene) => scenes.push(scene),
    play: ({ cue }) => cues.push(cue),
    playNature: (sound) => nature.push(sound),
  };
  const director = createSoundDirector({
    store,
    audio,
    events,
    readMood: () => place.mood,
    now: () => time.now,
    random: () => 0.5,
  });
  const goTo = (day, hour) => store.update({ clock: { day, minutes: atTime(hour) } });
  return { store, scenes, cues, nature, time, events, place, director, goTo };
};

test('sem partida, ou no prólogo, a trilha do vale fica em silêncio', () => {
  const { director, scenes } = setUp();
  director.tick();
  assert.deepEqual(scenes.map(({ track }) => track), [null]);
});

test('a música segue a estação e a hora do jogo, também depois de carregar ou dormir', () => {
  const { director, scenes, place, goTo } = setUp();
  place.mood = Mood.EXPLORING;
  const heard = [[1, 9], [1, 22], [1 + SEASON_DAYS, 9], [1 + 3 * SEASON_DAYS, 2]].map(([day, hour]) => {
    goTo(day, hour);
    director.tick();
    return scenes.at(-1).track;
  });
  assert.deepEqual(heard, [Track.SPRING_DAY, Track.SPRING_NIGHT, Track.SUMMER_DAY, Track.WINTER_NIGHT]);
});

test('quadros iguais não repetem ordens ao áudio', () => {
  const { director, scenes, place } = setUp();
  place.mood = Mood.EXPLORING;
  Array.from({ length: 120 }, director.tick);
  assert.equal(scenes.length, 1);
  place.mood = Mood.TELLING;
  director.tick();
  assert.deepEqual(scenes.at(-1), { ...scenes[0], mood: Mood.TELLING });
});

test('os sons da partida só tocam enquanto se joga', () => {
  const { store, cues, place } = setUp();
  const wear = () =>
    store.update({
      inventory: store.state.inventory.with(0, {
        ...store.state.inventory[0],
        durability: store.state.inventory[0].durability - 1,
      }),
    });
  wear();
  assert.deepEqual(cues, []);
  place.mood = Mood.EXPLORING;
  wear();
  assert.deepEqual(cues, [SoundCue.TILL]);
});

const standAt = (column, changes = {}) => ({
  location: { regionId: 'village', column, row: 24, facing: 'right', ...changes },
});

test('andar soa conforme o chão, e ficar parado não', () => {
  const { store, cues, place } = setUp();
  place.mood = Mood.EXPLORING;
  store.update(standAt(24));
  for (let column = 24; column < 27; column += 0.1) store.update(standAt(column));
  const steps = cues.length;
  assert.ok(steps >= 2 && cues.every((cue) => cue === SoundCue.STEP_STONE));
  Array.from({ length: 60 }, () => store.update(standAt(27)));
  assert.equal(cues.length, steps);
});

test('a natureza chama com o tempo real, mesmo com a personagem parada', () => {
  const { store, nature, time, place, director, goTo } = setUp();
  place.mood = Mood.EXPLORING;
  store.update(standAt(14, { regionId: 'farm', row: 14 }));
  goTo(1, 9);
  for (; time.now < 60_000; time.now += 100) director.tick();
  const heard = nature.length;
  assert.ok(heard > 3 && heard < 60, `${heard}`);
  place.mood = Mood.SILENT;
  for (; time.now < 120_000; time.now += 100) director.tick();
  assert.equal(nature.length, heard);
});

test('voltar depois de muito tempo não solta os sons perdidos de uma vez', () => {
  const { store, nature, time, place, director } = setUp();
  place.mood = Mood.EXPLORING;
  store.update(standAt(14, { regionId: 'farm', row: 14 }));
  director.tick();
  time.now = 3_600_000;
  director.tick();
  assert.ok(nature.length <= 4);
});

test('quem passa perto se ouve, e quem está longe não', () => {
  const { store, nature, place } = setUp();
  place.mood = Mood.EXPLORING;
  store.update(standAt(24));
  const stroll = (column) => {
    const npc = { regionId: 'village', x: column * 16, y: 25 * 16, activity: 'walking', facing: 'right', mode: 'commuting', blockIndex: 0 };
    store.update({ routines: { bento: npc } });
  };
  for (let column = 40; column < 44; column += 0.1) stroll(column);
  assert.equal(nature.length, 0);
  for (let column = 23; column < 27; column += 0.1) stroll(column);
  assert.ok(nature.length >= 3);
  assert.ok(nature.every(({ cue, level }) => cue === SoundCue.STEP_STONE && level <= 0.5));
});

test('a interface soa pelos avisos, calada quando a ação já soou ou não há partida', () => {
  const { store, cues, events, place, director } = setUp();
  events.announce(SoundCue.CONFIRM);
  assert.deepEqual(cues, []);
  place.mood = Mood.TELLING;
  events.announce(SoundCue.CONFIRM);
  store.update({ economy: { ...store.state.economy, balance: 999 } });
  events.announce(SoundCue.CONFIRM);
  assert.deepEqual(cues, [SoundCue.CONFIRM, SoundCue.COIN]);
  director.tick();
  events.announce(SoundCue.CLOSE);
  assert.equal(cues.at(-1), SoundCue.CLOSE);
});
