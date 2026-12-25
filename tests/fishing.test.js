import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SEASON_WEATHER, Weather } from '../src/domain/climate/weatherConfig.js';
import { Season } from '../src/domain/time/calendar.js';
import { createEconomy } from '../src/domain/commerce.js';
import { FISH, Habitat, chooseFish, findHabitat, listActiveFish, listFish } from '../src/domain/fish.js';
import {
  BITE_WINDOW_MS,
  FishingPhase,
  MAX_MISSES,
  advanceFishing,
  castLine,
  isFishingOver,
  pullLine,
  resolveCursor,
} from '../src/domain/fishing.js';
import { RegionId, createRegionMap } from '../src/domain/regions.js';
import { DayPeriod } from '../src/domain/time/dayPeriod.js';

const { FARM, ROAD, BEACH, CAVE, VILLAGE } = RegionId;
const { CASTING, WAITING, BITE, REELING, CAUGHT, ESCAPED, RETRIEVED } = FishingPhase;
const half = () => 0.5;
const at = (period, season = Season.SPRING, weather = Weather.SUNNY) => ({ period, season, weather });
const cast = (random = half) => castLine(Habitat.RIVER, at(DayPeriod.MORNING), random);
const until = (line, phase) => {
  let current = line;
  for (let guard = 0; guard < 2000 && current.phase !== phase; guard += 1) {
    current = advanceFishing(current, 16);
  }
  assert.equal(current.phase, phase);
  return current;
};
const isOnZone = (line) => {
  const cursor = resolveCursor(line);
  return cursor >= line.zone.start && cursor <= line.zone.start + line.zone.width;
};
const seek = (line, wanted) => {
  let current = line;
  for (let guard = 0; guard < 5000 && isOnZone(current) !== wanted; guard += 1) {
    current = advanceFishing(current, 8);
  }
  return current;
};

test('cada água tem as próprias espécies, com valores e raridades diferentes', () => {
  const { sellPrices } = createEconomy();
  Object.values(Habitat).forEach((habitat) => assert.ok(listFish(habitat).length >= 1, habitat));
  const prices = Object.keys(FISH).map((itemId) => sellPrices[itemId]);
  assert.ok(prices.every((price) => price > 0));
  assert.equal(new Set(prices).size, prices.length);
  assert.ok(new Set(Object.values(FISH).map(({ weight }) => weight)).size >= 3);
});

test('o habitat vem da água à frente', () => {
  const find = (regionId, terrain, isSolid = true) => {
    const { map } = createRegionMap(regionId);
    for (let row = 0; row < map.rows; row += 1) {
      const column = map.terrain[row].findIndex(
        (tile, index) => tile === terrain && map.solid[row][index] === isSolid,
      );
      if (column >= 0) return findHabitat(regionId, map, { column, row });
    }
    return undefined;
  };
  assert.equal(find(FARM, 'water'), Habitat.LAKE);
  assert.equal(find(VILLAGE, 'water'), Habitat.LAKE);
  assert.equal(find(ROAD, 'water'), Habitat.RIVER);
  assert.equal(find(BEACH, 'sea'), Habitat.SEA);
  assert.equal(find(CAVE, 'cave-water'), Habitat.GROTTO);
  assert.equal(find(FARM, 'grass', false), null);
  assert.equal(find(BEACH, 'sea', false), null);
  assert.equal(findHabitat(FARM, createRegionMap(FARM).map, { column: -1, row: 999 }), null);
});

test('o sorteio respeita os pesos e só traz quem está ativo no período', () => {
  Object.values(Habitat).forEach((habitat) =>
    Object.values(DayPeriod).forEach((period) => {
      const species = listActiveFish(habitat, at(period));
      const drawn = Array.from({ length: 200 }, (_, index) =>
        chooseFish(habitat, at(period), () => index / 200),
      );
      assert.deepEqual([...new Set(drawn)].sort(), [...species].sort());
      const count = (itemId) => drawn.filter((entry) => entry === itemId).length;
      const byWeight = [...species].sort((a, b) => FISH[b].weight - FISH[a].weight);
      assert.ok(count(byWeight[0]) >= count(byWeight.at(-1)));
    }),
  );
});

test('dá para pescar em toda água a qualquer hora, estação e tempo, e cada espécie tem a sua', () => {
  Object.values(Habitat).forEach((habitat) => {
    const moments = Object.values(DayPeriod).flatMap((period) =>
      Object.values(Season).flatMap((season) =>
        Object.keys(SEASON_WEATHER[season]).map((weather) => at(period, season, weather)),
      ),
    );
    moments.forEach((moment) =>
      assert.ok(listActiveFish(habitat, moment).length >= 1, JSON.stringify(moment)),
    );
    const found = new Set(moments.flatMap((moment) => listActiveFish(habitat, moment)));
    assert.deepEqual([...found].sort(), listFish(habitat).sort());
  });
  const activities = Object.values(FISH).map(({ activeIn }) => activeIn.join());
  assert.ok(new Set(activities).size >= 4);
});

test('ciclo completo: lançar, esperar, fisgar e capturar', () => {
  const line = cast();
  assert.equal(line.phase, CASTING);
  let hooked = pullLine(until(until(line, WAITING), BITE), half);
  assert.equal(hooked.phase, REELING);
  const { hits } = FISH[hooked.fishId];
  for (let hit = 0; hit < hits; hit += 1) hooked = pullLine(seek(hooked, true), half);
  assert.equal(hooked.phase, CAUGHT);
  assert.ok(isFishingOver(hooked));
});

test('puxar cedo recolhe a linha e puxar tarde deixa o peixe ir', () => {
  assert.equal(pullLine(until(cast(), WAITING), half).phase, RETRIEVED);
  const late = advanceFishing(until(cast(), BITE), BITE_WINDOW_MS + 1);
  assert.equal(late.phase, ESCAPED);
  assert.equal(pullLine(late, half), late);
});

test('errar demais solta o peixe; durante o lançamento o comando é ignorado', () => {
  let line = pullLine(until(cast(), BITE), half);
  for (let miss = 0; miss < MAX_MISSES; miss += 1) {
    assert.equal(line.phase, REELING);
    line = pullLine(seek(line, false), half);
  }
  assert.equal(line.phase, ESCAPED);
  const casting = cast();
  assert.equal(pullLine(casting, half), casting);
});

test('o cursor e a faixa ficam sempre dentro da barra', () => {
  [0, 0.25, 0.999].forEach((value) => {
    let line = pullLine(until(cast(() => value), BITE), () => value);
    for (let step = 0; step < 400; step += 1) {
      line = advanceFishing(line, 16);
      const cursor = resolveCursor(line);
      assert.ok(cursor >= 0 && cursor <= 1);
      assert.ok(line.zone.start >= 0 && line.zone.start + line.zone.width <= 1);
    }
  });
});
