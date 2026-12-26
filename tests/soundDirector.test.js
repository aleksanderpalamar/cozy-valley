import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Mood } from '../src/audio/valley/mood.js';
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
  const audio = { follow: (scene) => scenes.push(scene), play: (cue) => cues.push(cue) };
  const director = createSoundDirector({ store, audio, readMood: () => place.mood });
  const goTo = (day, hour) => store.update({ clock: { day, minutes: atTime(hour) } });
  return { store, scenes, cues, place, director, goTo };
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
  assert.deepEqual(cues, [SoundCue.TOOL]);
});
