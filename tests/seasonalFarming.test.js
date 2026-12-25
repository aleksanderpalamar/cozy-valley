import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Weather } from '../src/domain/climate/weatherConfig.js';
import { buyItem, createEconomy, isOffered, sellPriceOf } from '../src/domain/commerce.js';
import {
  CROPS,
  CropId,
  DORMANT_PACE,
  FULL_PACE,
  LAST_STAGE,
  growthPaceOf,
  listBestSeasons,
} from '../src/domain/crops.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { FOODS } from '../src/domain/foods.js';
import { createGameState } from '../src/domain/gameState.js';
import { estimateHarvest, growingTimeOf } from '../src/domain/harvestEstimate.js';
import { ItemId } from '../src/domain/items.js';
import { MOISTURE_MS, advancePlots, isMature } from '../src/domain/plots.js';
import { restUntil } from '../src/domain/rest.js';
import { SEASON_DAYS, Season, seasonOf } from '../src/domain/time/calendar.js';
import { findNextMorning, passTime } from '../src/domain/time/passTime.js';
import { GAME_HOUR, atTime } from '../src/domain/time/timeConfig.js';
import { describeCropPlan, describePlanting, describeSeed } from '../src/farming/describeSeed.js';

const { SPRING, SUMMER, AUTUMN, WINTER } = Season;
const { SUNNY, CLOUDY, RAIN, SNOW } = Weather;
const SEASONS = Object.values(Season);
const skyOf = (day, weather) => ({
  day,
  blocks: Array.from({ length: 3 }, () => ({ weather, intensity: 0.8 })),
});
const stateIn = (season, weather = SUNNY, changes = {}) => {
  const day = 2 + SEASONS.indexOf(season) * SEASON_DAYS;
  return {
    ...createGameState(),
    clock: { day, minutes: atTime(9) },
    climate: { seed: 1, today: skyOf(day, weather), tomorrow: skyOf(day + 1, weather) },
    ...changes,
  };
};
const plotOf = (cropId, moistureMs = MOISTURE_MS, growthMs = 0) =>
  new Map([['5,5', { moistureMs, crop: { cropId, growthMs } }]]);
const only = (plots) => plots.get('5,5');
const grownIn = (cropId, season, weather = SUNNY) =>
  only(advancePlots(plotOf(cropId), GAME_HOUR, { season, weather })).crop.growthMs;

test('toda estação tem o que plantar e o que comer da horta', () => {
  SEASONS.forEach((season) => {
    const crops = Object.values(CROPS).filter(({ paces }) => paces[season] === FULL_PACE);
    assert.ok(crops.length >= 1, season);
    assert.ok(crops.every(({ produce }) => produce in FOODS));
  });
  Object.keys(CROPS).forEach((cropId) => assert.ok(listBestSeasons(cropId).length >= 1, cropId));
});

test('fora da época a planta cresce mais devagar ou dorme', () => {
  assert.equal(grownIn(CropId.PUMPKIN, AUTUMN), GAME_HOUR * 1.15);
  assert.equal(grownIn(CropId.PUMPKIN, SPRING, CLOUDY), GAME_HOUR * 0.5);
  assert.equal(grownIn(CropId.STRAWBERRY, WINTER), 0);
  assert.equal(grownIn(CropId.KALE, SUMMER), 0);
});

test('as plantas das missões nunca param de crescer', () => {
  [CropId.RADISH, CropId.PUMPKIN, CropId.TURNIP].forEach((cropId) =>
    SEASONS.forEach((season) => assert.ok(CROPS[cropId].paces[season] > DORMANT_PACE)),
  );
});

test('o tempo preferido ajuda um pouco e nenhum tempo prejudica', () => {
  Object.keys(CROPS).forEach((cropId) =>
    SEASONS.forEach((season) =>
      Object.values(Weather).forEach((weather) => {
        const pace = growthPaceOf(cropId, { season, weather });
        const base = CROPS[cropId].paces[season];
        assert.ok(pace === base || pace === base * 1.15);
      }),
    ),
  );
});

test('a chuva molha a terra seca, com ou sem planta', () => {
  const plots = new Map([...plotOf(CropId.TURNIP, 0), ['6,5', { moistureMs: 0, crop: null }]]);
  const later = passTime(stateIn(SPRING, RAIN, { plots }), 2 * GAME_HOUR);
  assert.deepEqual(only(later.plots), {
    moistureMs: MOISTURE_MS,
    crop: { cropId: CropId.TURNIP, growthMs: 2 * GAME_HOUR },
  });
  assert.equal(later.plots.get('6,5').moistureMs, MOISTURE_MS);
});

test('dormir numa noite que vira chuva rega só a partir da chuva', () => {
  const state = stateIn(SPRING, SUNNY, { plots: plotOf(CropId.TURNIP, 0) });
  const night = {
    ...state,
    clock: { ...state.clock, minutes: atTime(22) },
    climate: { ...state.climate, tomorrow: skyOf(state.clock.day + 1, RAIN) },
  };
  const morning = restUntil(night, findNextMorning(night.clock));
  assert.equal(only(morning.plots).crop.growthMs, 6.5 * GAME_HOUR);
  assert.equal(only(morning.plots).moistureMs, MOISTURE_MS);
});

test('o sol do verão seca mais rápido, e o frio segura a umidade', () => {
  const moistureIn = (season, weather) =>
    only(advancePlots(plotOf(CropId.RADISH), GAME_HOUR, { season, weather })).moistureMs;
  assert.equal(moistureIn(SUMMER, SUNNY), MOISTURE_MS - 1.25 * GAME_HOUR);
  assert.equal(moistureIn(SPRING, SUNNY), MOISTURE_MS - GAME_HOUR);
  assert.equal(moistureIn(WINTER, SNOW), MOISTURE_MS - 0.6 * GAME_HOUR);
});

test('a virada da estação não destrói plantas, estoque nem a planta madura', () => {
  const ripe = growingTimeOf(CropId.STRAWBERRY);
  const plots = new Map([
    ['5,5', { moistureMs: MOISTURE_MS, crop: { cropId: CropId.STRAWBERRY, growthMs: ripe } }],
    ['6,5', { moistureMs: MOISTURE_MS, crop: { cropId: CropId.TOMATO, growthMs: GAME_HOUR } }],
  ]);
  const start = stateIn(SPRING, SUNNY, { plots });
  const yearLater = passTime(start, 4 * SEASON_DAYS * 24 * GAME_HOUR);
  assert.equal(yearLater.plots.size, 2);
  assert.equal(isMature(only(yearLater.plots)), true);
  assert.ok(yearLater.plots.get('6,5').crop.growthMs >= GAME_HOUR);
  assert.deepEqual(yearLater.inventory, start.inventory);
});

test('a previsão de colheita bate com a planta bem regada, até quando ela dorme no caminho', () => {
  const state = stateIn(AUTUMN, SNOW, { clock: { day: 84, minutes: atTime(20) } });
  assert.equal(seasonOf(state), AUTUMN);
  Object.keys(CROPS).forEach((cropId) => {
    const ready = estimateHarvest(state, cropId);
    let current = { ...state, plots: plotOf(cropId) };
    while (!isMature(only(current.plots))) {
      const plots = plotOf(cropId, MOISTURE_MS, only(current.plots).crop.growthMs);
      current = passTime({ ...current, plots }, GAME_HOUR);
    }
    const early = ready.day - current.clock.day;
    assert.ok(early >= 0 && early <= 2, `${cropId}: ${ready.day} e ${current.clock.day}`);
  });
  assert.equal(estimateHarvest(state, CropId.TOMATO).day, 113 + 0);
});

test('a semente conta época, duração e colheita antes de plantar', () => {
  const summer = stateIn(SUMMER);
  assert.equal(
    describeCropPlan(summer, CropId.TOMATO),
    'Melhor época: verão · 9h de terra molhada · boa época agora · colheita prevista: hoje, 18:00',
  );
  assert.match(describeSeed(summer, ItemId.KALE_SEEDS), /dorme no verão .* de outono/);
  assert.match(describeSeed(stateIn(SPRING), ItemId.PUMPKIN_SEEDS), /cresce devagar agora · .*amanhã/);
  assert.equal(describeSeed(summer, ItemId.HOE), null);
  assert.match(describePlanting(summer, CropId.KALE), /No verão, a planta dorme .* sem se perder/);
  assert.match(describePlanting(summer, CropId.RADISH), /mais devagar/);
  assert.equal(describePlanting(summer, CropId.TOMATO), null);
});

test('a loja troca sementes com a estação e mantém o básico o ano todo', () => {
  const offeredIn = (season) =>
    Object.keys(createEconomy().buyPrices).filter((itemId) => isOffered(stateIn(season), itemId));
  SEASONS.forEach((season) =>
    [ItemId.RADISH_SEEDS, ItemId.TURNIP_SEEDS, ItemId.BREAD, ItemId.FEED].forEach((itemId) =>
      assert.ok(offeredIn(season).includes(itemId), `${itemId} em ${season}`),
    ),
  );
  assert.ok(offeredIn(WINTER).includes(ItemId.KALE_SEEDS));
  assert.equal(offeredIn(WINTER).includes(ItemId.STRAWBERRY_SEEDS), false);
  assert.equal(buyItem(stateIn(WINTER), ItemId.TOMATO_SEEDS).reason, FailureReason.OUT_OF_SEASON);
  assert.equal(buyItem(stateIn(SPRING), ItemId.TOMATO_SEEDS).ok, true);
});

test('guardar a colheita para fora da época vale a pena, sem virar truque', () => {
  assert.equal(sellPriceOf(stateIn(SUMMER), ItemId.TOMATO), 30);
  assert.equal(sellPriceOf(stateIn(WINTER), ItemId.TOMATO), 38);
  assert.equal(sellPriceOf(stateIn(WINTER), ItemId.EGG), sellPriceOf(stateIn(SUMMER), ItemId.EGG));
  const { buyPrices, sellPrices } = createEconomy();
  Object.values(CROPS).forEach(({ seed, produce }) =>
    assert.ok(sellPrices[produce] > buyPrices[seed] && buyPrices[produce] === undefined),
  );
});

test('os estágios continuam os mesmos para todas as plantas', () => {
  Object.keys(CROPS).forEach((cropId) => assert.equal(growingTimeOf(cropId), CROPS[cropId].stageMs * LAST_STAGE));
});
