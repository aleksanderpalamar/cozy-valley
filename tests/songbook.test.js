import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EventTrack } from '../src/domain/soundscape/performance.js';
import { Track } from '../src/domain/soundscape/seasonalTrack.js';
import { Channel } from '../src/music/arrangement.js';
import { SONGBOOK, openSong } from '../src/music/songbook.js';
import { readBars, readLine } from '../src/music/notation.js';

const TRACKS = [...Object.values(Track), ...Object.values(EventTrack)];
const RANGES = Object.freeze({
  [Channel.LEAD]: [53, 89],
  [Channel.HARMONY]: [53, 82],
  [Channel.BASS]: [36, 65],
});
const songOf = (track) => ({ track, ...openSong(track) });
const secondsOf = ({ ticks, secondsPerTick }) => ticks * secondsPerTick;
const channelOf = ({ notes }, channel) => notes.filter((note) => note.channel === channel);

test('todo compasso das nove peças fecha a conta, em todas as vozes', () => {
  TRACKS.forEach((track) => {
    const { barTicks, sections, form } = SONGBOOK[track].score;
    assert.deepEqual(new Set(form), new Set(Object.keys(sections)), track);
    Object.entries(sections).forEach(([name, { melody, bass, counter = melody, chords = melody }]) => {
      const bars = readBars(melody).length;
      [melody, bass, counter].forEach((line) =>
        readBars(line).forEach(({ ticks }, index) =>
          assert.equal(ticks, barTicks, `${track}/${name}, compasso ${index + 1}`),
        ),
      );
      [bass, counter, chords].forEach((line) =>
        assert.equal(line.split('|').length, bars, `${track}/${name}`),
      );
    });
  });
});

test('são quatro canais, e cada canal toca uma nota por vez, como nos consoles antigos', () => {
  TRACKS.map(songOf).forEach((song) => {
    assert.ok(new Set(song.notes.map(({ channel }) => channel)).size <= 4);
    Object.values(Channel).forEach((channel) => {
      channelOf(song, channel).reduce((freeAt, { at, ticks }) => {
        assert.ok(at >= freeAt, `${song.track}/${channel} no tempo ${at}`);
        return at + ticks;
      }, 0);
    });
  });
});

test('cada voz fica no seu registro, sem agudos estridentes', () => {
  TRACKS.map(songOf).forEach((song) =>
    Object.entries(RANGES).forEach(([channel, [lowest, highest]]) =>
      channelOf(song, channel).forEach(({ pitch, at }) =>
        assert.ok(pitch >= lowest && pitch <= highest, `${song.track}/${channel} ${pitch} em ${at}`),
      ),
    ),
  );
});

test('nenhuma nota ultrapassa o fim, então a volta ao começo é limpa', () => {
  TRACKS.map(songOf).forEach(({ track, notes, ticks }) => {
    assert.ok(notes.every((note) => note.at + note.ticks <= ticks), track);
    assert.ok(notes.some(({ at }) => at === 0), track);
  });
});

test('as peças duram o bastante para não cansar', () => {
  TRACKS.map(songOf).forEach((song) => assert.ok(secondsOf(song) >= 60, song.track));
});

test('o dia tem percussão e mais notas por segundo do que a noite', () => {
  const pairs = [
    [Track.SPRING_DAY, Track.SPRING_NIGHT],
    [Track.SUMMER_DAY, Track.SUMMER_NIGHT],
    [Track.AUTUMN_DAY, Track.AUTUMN_NIGHT],
    [Track.WINTER_DAY, Track.WINTER_NIGHT],
  ];
  const density = (song) => song.notes.length / secondsOf(song);
  pairs.map((pair) => pair.map(songOf)).forEach(([day, night]) => {
    assert.ok(channelOf(day, Channel.DRUMS).length > 0, day.track);
    assert.equal(channelOf(night, Channel.DRUMS).length, 0, night.track);
    assert.ok(density(day) > density(night), day.track);
  });
});

test('as oito melodias são diferentes, e os temas começam como na edição de 1725', () => {
  const opening = (track, count) =>
    channelOf(songOf(track), Channel.LEAD)
      .slice(0, count)
      .map(({ pitch }) => pitch);
  assert.equal(new Set(TRACKS.map((track) => opening(track, 12).join())).size, TRACKS.length);
  const written = {
    [Track.SPRING_DAY]: 'G#5e*3 F#5s E5s B5q.',
    [Track.SPRING_NIGHT]: 'G#5q E5q C#5q G#5e F#5e G#5h',
    [Track.SUMMER_DAY]: 'G4s G3s*11 F4s',
    [Track.SUMMER_NIGHT]: 'G5h~ G5q. Bb5e C5h',
    [Track.AUTUMN_DAY]: 'A5e*3 Bb5e A5q A5e Bb5e',
    [Track.AUTUMN_NIGHT]: 'E5h.~ E5h. Bb5h.',
    [Track.WINTER_DAY]: 'Bb5e*16 Ab5e*8',
    [Track.WINTER_NIGHT]: 'Eb5e Bb5s Ab5s G5e F5s Eb5s F5e Bb4e',
  };
  Object.entries(written).forEach(([track, line]) => {
    const pitches = readLine(line).notes.map(({ pitch }) => pitch);
    assert.deepEqual(opening(track, pitches.length), pitches, track);
  });
});

test('a música é montada uma vez só e reaproveitada', () => {
  assert.equal(openSong(Track.AUTUMN_DAY), openSong(Track.AUTUMN_DAY));
});

test('a noite soa mais baixa do que o dia', () => {
  const loudest = (track) => Math.max(...openSong(track).notes.map(({ level }) => level));
  assert.ok(loudest(Track.AUTUMN_NIGHT) < loudest(Track.AUTUMN_DAY));
});
