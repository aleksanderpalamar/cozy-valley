import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { RegionId } from '../src/domain/regionIds.js';
import { PlaceTrack, silentMusic, chooseTrack, musicOf } from '../src/domain/soundscape/regionalMusic.js';
import { Track, chooseSeasonalTrack } from '../src/domain/soundscape/seasonalTrack.js';
import { SEASON_DAYS } from '../src/domain/time/calendar.js';
import { atTime } from '../src/domain/time/timeConfig.js';
import { Channel } from '../src/music/arrangement.js';
import { SONGBOOK, openSong } from '../src/music/songbook.js';
import { readBars } from '../src/music/notation.js';
import { sceneOf, setUp } from './support/valleyAudioScenario.js';

const { FARM, ROAD, VILLAGE, BEACH, CEMETERY, HOME, LIBRARY } = RegionId;
const state = createGameState();
const at = (regionId, season = 0, hour = 12) => ({
  ...state,
  clock: { day: state.calendar.firstDay + season * SEASON_DAYS, minutes: atTime(hour) },
  location: { regionId, column: 5, row: 5 },
});
const song = openSong(PlaceTrack.CEMETERY);
const RANGES = { [Channel.LEAD]: [53, 82], [Channel.HARMONY]: [53, 82], [Channel.BASS]: [36, 65] };
const leadOf = ({ notes }) => notes.filter(({ channel }) => channel === Channel.LEAD);

test('fazenda, estrada, vila, praia e interiores seguem as estações', () => {
  [FARM, ROAD, VILLAGE, BEACH, HOME, LIBRARY].forEach((regionId) =>
    [0, 1, 2, 3].forEach((season) =>
      [12, 23].forEach((hour) =>
        assert.equal(chooseTrack(at(regionId, season, hour)), chooseSeasonalTrack(at(regionId, season, hour))),
      ),
    ),
  );
});

test('o cemitério tem música própria, a mesma em toda hora, estação e clima', () => {
  [0, 1, 2, 3].forEach((season) =>
    [5, 12, 18, 23].forEach((hour) => assert.equal(chooseTrack(at(CEMETERY, season, hour)), PlaceTrack.CEMETERY)),
  );
  const others = Object.values(RegionId).filter((regionId) => regionId !== CEMETERY);
  others.forEach((regionId) => assert.notEqual(chooseTrack(at(regionId)), PlaceTrack.CEMETERY, regionId));
});

test('toda região tem uma escolha declarada, e quem não tem música declara isso', () => {
  Object.values(RegionId).forEach((regionId) => assert.equal(typeof musicOf(regionId), 'function', regionId));
  assert.equal(musicOf(RegionId.RUINS), silentMusic);
  assert.equal(chooseTrack({ ...at(FARM), location: null }), Track.SPRING_DAY);
});

test('a música do cemitério fecha todos os compassos e volta ao começo sem corte', () => {
  const { barTicks, sections, form } = SONGBOOK[PlaceTrack.CEMETERY].score;
  assert.deepEqual(new Set(form), new Set(Object.keys(sections)));
  Object.entries(sections).forEach(([name, { melody, bass, counter = melody, chords = melody }]) => {
    [melody, bass, counter].forEach((line) =>
      readBars(line).forEach(({ ticks }, index) => assert.equal(ticks, barTicks, `${name} ${index + 1}`)),
    );
    [bass, counter, chords].forEach((line) => assert.equal(line.split('|').length, melody.split('|').length, name));
  });
  assert.ok(song.notes.every(({ at: start, ticks }) => start + ticks <= song.ticks));
  assert.ok(song.notes.some(({ at: start }) => start === 0));
});

test('é lenta, macia, com pausas de verdade, e longa o bastante para não cansar', () => {
  assert.ok(song.ticks * song.secondsPerTick >= 120);
  assert.equal(song.notes.filter(({ channel }) => channel === Channel.DRUMS).length, 0);
  Object.entries(RANGES).forEach(([channel, [lowest, highest]]) => {
    let freeAt = 0;
    song.notes
      .filter((note) => note.channel === channel)
      .forEach(({ pitch, at: start, ticks }) => {
        assert.ok(pitch >= lowest && pitch <= highest, `${channel} ${pitch}`);
        assert.ok(start >= freeAt, `${channel} ${start}`);
        freeAt = start + ticks;
      });
  });
  const lead = leadOf(song);
  const rests = lead.slice(1).map((note, index) => note.at - lead[index].at - lead[index].ticks);
  assert.ok(rests.filter((ticks) => ticks >= 24).length >= 3);
  assert.ok(rests.filter((ticks) => ticks >= 8).length >= 8);
  assert.ok(new Set(song.notes.map(({ level }) => level)).size >= 3);
});

test('a melodia é própria: nenhum tema das estações aparece nela', () => {
  const stepsOf = (track) => leadOf(openSong(track)).slice(1).map((note, index, notes) => note.pitch - (index === 0 ? leadOf(openSong(track))[0].pitch : notes[index - 1].pitch));
  const own = stepsOf(PlaceTrack.CEMETERY).join();
  Object.values(Track).forEach((track) => assert.ok(!own.includes(stepsOf(track).slice(0, 8).join()), track));
});

test('entrar e sair troca uma música por vez, e ficar no lugar não recomeça nada', () => {
  const { audio, opened, run } = setUp();
  audio.unlock();
  audio.follow(sceneOf(Track.SPRING_DAY));
  run(4);
  audio.follow(sceneOf(PlaceTrack.CEMETERY));
  run(6);
  const before = opened.length;
  Array.from({ length: 20 }).forEach(() => {
    audio.follow(sceneOf(PlaceTrack.CEMETERY));
    run(1);
  });
  assert.equal(opened.length, before);
  audio.follow(sceneOf(Track.SPRING_NIGHT));
  run(6);
  assert.deepEqual(opened, [Track.SPRING_DAY, PlaceTrack.CEMETERY, Track.SPRING_NIGHT]);
});
