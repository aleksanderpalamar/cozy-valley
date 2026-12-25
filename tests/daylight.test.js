import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolveDaylight } from '../src/domain/time/daylight.js';
import { describeSky } from '../src/domain/time/sky.js';
import { DAY_MINUTES, atTime } from '../src/domain/time/timeConfig.js';

const at = (...time) => ({ day: 1, minutes: atTime(...time) });
const luminance = ([red, green, blue]) => 0.3 * red + 0.59 * green + 0.11 * blue;

test('ao meio-dia a luz é neutra e as lâmpadas estão apagadas', () => {
  assert.deepEqual(resolveDaylight(at(12)), { tint: [255, 255, 255], lamps: 0, windows: 0 });
});

test('à noite escurece com azul, sem perder a legibilidade, e as lâmpadas acendem', () => {
  const { tint, lamps, windows } = resolveDaylight(at(22));
  assert.ok(tint[2] > tint[0]);
  assert.ok(luminance(tint) > 90 && luminance(tint) < 160);
  assert.equal(lamps, 1);
  assert.equal(windows, 1);
});

test('de madrugada as janelas dormem, mas os postes continuam acesos', () => {
  const { lamps, windows } = resolveDaylight(at(2));
  assert.equal(lamps, 1);
  assert.equal(windows, 0);
});

test('nenhum minuto do dia traz um salto de luz, nem na virada da meia-noite', () => {
  for (let minutes = 0; minutes < DAY_MINUTES; minutes += 1) {
    const now = resolveDaylight({ day: 1, minutes });
    const next = resolveDaylight({ day: 1, minutes: (minutes + 1) % DAY_MINUTES });
    now.tint.forEach((channel, index) =>
      assert.ok(Math.abs(channel - next.tint[index]) <= 3, `${minutes} ${channel}`),
    );
    assert.ok(Math.abs(now.lamps - next.lamps) <= 0.05);
    assert.ok(Math.abs(now.windows - next.windows) <= 0.05);
  }
});

test('o sol nasce, sobe até o meio do arco e se põe', () => {
  const sunrise = describeSky(at(6)).sun;
  const noon = describeSky(at(12)).sun;
  const sunset = describeSky(at(18)).sun;
  assert.ok(sunrise.progress < noon.progress && noon.progress < sunset.progress);
  assert.ok(noon.height > 0.99);
  assert.ok(Math.abs(sunrise.height - sunset.height) < 0.01);
  assert.equal(describeSky(at(12)).moon, null);
  assert.equal(describeSky(at(12)).night, 0);
});

test('a lua assume o arco à noite, atravessa a meia-noite e traz as estrelas', () => {
  const evening = describeSky(at(21));
  const lateNight = describeSky(at(3));
  assert.equal(evening.sun, null);
  assert.ok(evening.moon.progress < describeSky(at(0)).moon.progress);
  assert.ok(describeSky(at(0)).moon.progress < lateNight.moon.progress);
  assert.equal(evening.night, 1);
  assert.equal(lateNight.night, 1);
});

test('sempre há sol ou lua no céu, e nunca os dois', () => {
  for (let minutes = 0; minutes < DAY_MINUTES; minutes += 5) {
    const { sun, moon, night, glow } = describeSky({ day: 1, minutes });
    assert.equal([sun, moon].filter(Boolean).length, 1);
    [night, glow].forEach((amount) => assert.ok(amount >= 0 && amount <= 1));
  }
});
