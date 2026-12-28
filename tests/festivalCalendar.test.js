import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Weather } from '../src/domain/climate/weatherConfig.js';
import { FestivalId, FestivalPhase } from '../src/domain/festival/festivalIds.js';
import { FESTIVALS } from '../src/domain/festival/festivals.js';
import { currentFestival, nextFestival } from '../src/domain/festival/festivalClock.js';
import { isSheltered, venueOf } from '../src/domain/festival/festivalVenue.js';
import { RegionId } from '../src/domain/regionIds.js';
import { Season, dateOf } from '../src/domain/time/calendar.js';
import { atTime } from '../src/domain/time/timeConfig.js';
import { festivalDay, withForecast } from './support/festivalScenario.js';

const { DISTANT, NEAR, PREPARING, OPEN, AFTERGLOW } = FestivalPhase;
const phaseAt = (festivalId, offset, hour, year = 1) =>
  currentFestival(festivalDay(festivalId, { offset, hour, year }))?.phase ?? DISTANT;

test('há uma festa por estação, perto do começo dela', () => {
  const seasons = Object.values(FESTIVALS).map(({ season }) => season);
  assert.deepEqual(seasons, Object.values(Season));
  Object.values(FESTIVALS).forEach(({ seasonDay }) => assert.ok(seasonDay >= 5 && seasonDay <= 8));
});

test('cada festa avisa antes, prepara, abre, fecha e deixa lembrança por alguns dias', () => {
  Object.entries(FESTIVALS).forEach(([festivalId, { opensAt, closesAt }]) => {
    const [opens, closes] = [opensAt / 60, closesAt / 60];
    assert.equal(phaseAt(festivalId, -5, 12), DISTANT, festivalId);
    assert.equal(phaseAt(festivalId, -4, 12), NEAR);
    assert.equal(phaseAt(festivalId, -1, 12), NEAR);
    assert.equal(phaseAt(festivalId, -1, 14), PREPARING);
    assert.equal(phaseAt(festivalId, 0, opens - 0.1), PREPARING);
    assert.equal(phaseAt(festivalId, 0, opens), OPEN);
    assert.equal(phaseAt(festivalId, 0, closes - 0.1), OPEN);
    assert.equal(phaseAt(festivalId, 0, closes), AFTERGLOW);
    assert.equal(phaseAt(festivalId, 3, 12), AFTERGLOW);
    assert.equal(phaseAt(festivalId, 4, 12), DISTANT);
  });
});

test('a festa volta todo ano, com o ano certo', () => {
  Object.keys(FESTIVALS).forEach((festivalId) => {
    const found = currentFestival(festivalDay(festivalId, { hour: 17, year: 3 }));
    assert.equal(found.festivalId, festivalId);
    assert.equal(found.year, 3);
    assert.equal(found.phase, OPEN);
  });
});

test('a próxima festa é sempre conhecida, inclusive na virada do ano', () => {
  const after = festivalDay(FestivalId.LIGHTS, { offset: 1, hour: 12 });
  const next = nextFestival(after);
  assert.equal(next.festivalId, FestivalId.FIRST_FLOWERS);
  const { season } = dateOf(after.calendar, after.clock.day + next.daysLeft);
  assert.equal(season, Season.SPRING);
  assert.equal(nextFestival(festivalDay(FestivalId.HARVEST, { hour: 12 })).daysLeft, 0);
});

test('com chuva no horário da festa, ela muda para a cantina; com neve, não', () => {
  const dry = withForecast(festivalDay(FestivalId.SUN_ARRIVAL, { hour: 15 }), Weather.SUNNY);
  const wet = withForecast(festivalDay(FestivalId.SUN_ARRIVAL, { hour: 15 }), Weather.RAIN);
  assert.equal(venueOf(dry, currentFestival(dry)).regionId, RegionId.BEACH);
  assert.equal(venueOf(wet, currentFestival(wet)).regionId, RegionId.CANTINA);
  assert.equal(isSheltered(wet, currentFestival(wet)), true);
  const snowy = withForecast(festivalDay(FestivalId.LIGHTS, { hour: 18 }), Weather.SNOW);
  assert.equal(venueOf(snowy, currentFestival(snowy)).regionId, RegionId.VILLAGE);
});

test('todas as festas terminam antes de a vila dormir', () => {
  Object.values(FESTIVALS).forEach(({ opensAt, closesAt }) => {
    assert.ok(closesAt - opensAt >= 5 * 60);
    assert.ok(closesAt <= atTime(20.5));
  });
});
