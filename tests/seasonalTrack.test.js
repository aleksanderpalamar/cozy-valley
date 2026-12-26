import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { Track, chooseTrack } from '../src/domain/soundscape/seasonalTrack.js';
import { SEASON_DAYS } from '../src/domain/time/calendar.js';
import { findNextMorning, passTime } from '../src/domain/time/passTime.js';
import { timeBetween } from '../src/domain/time/clock.js';
import { atTime } from '../src/domain/time/timeConfig.js';

const at = (state, season, hour, minute = 0) => ({
  ...state,
  clock: { day: state.calendar.firstDay + season * SEASON_DAYS, minutes: atTime(hour, minute) },
});

test('cada estação tem uma música de dia e outra de noite', () => {
  const state = createGameState();
  const chosen = [0, 1, 2, 3].flatMap((season) => [
    chooseTrack(at(state, season, 12)),
    chooseTrack(at(state, season, 23)),
  ]);
  assert.deepEqual(chosen, Object.values(Track));
});

test('a troca acompanha as lâmpadas: manhãzinha e fim de tarde', () => {
  const trackAt = (hour, minute) => chooseTrack(at(createGameState(), 0, hour, minute));
  assert.equal(trackAt(5, 30), Track.SPRING_NIGHT);
  assert.equal(trackAt(7), Track.SPRING_DAY);
  assert.equal(trackAt(17, 30), Track.SPRING_DAY);
  assert.equal(trackAt(19, 15), Track.SPRING_NIGHT);
});

test('dormir na última noite da estação acorda com a música da seguinte', () => {
  const state = at(createGameState(), 1, 22);
  const lastNight = { ...state, clock: { ...state.clock, day: state.clock.day - 1 } };
  assert.equal(chooseTrack(lastNight), Track.SPRING_NIGHT);
  const morning = findNextMorning(lastNight.clock);
  const awake = passTime(lastNight, timeBetween(lastNight.clock, { ...morning, minutes: atTime(7) }));
  assert.equal(chooseTrack(awake), Track.SUMMER_DAY);
});
