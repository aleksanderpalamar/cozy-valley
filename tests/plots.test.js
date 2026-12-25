import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Weather } from '../src/domain/climate/weatherConfig.js';
import { Season } from '../src/domain/time/calendar.js';
import { CROPS, CropId, LAST_STAGE } from '../src/domain/crops.js';
import { MOISTURE_MS, advancePlots, havePlotsChanged, isWet, resolveStage } from '../src/domain/plots.js';

const { stageMs } = CROPS[CropId.TURNIP];
const plot = (moistureMs, growthMs = 0) => ({
  moistureMs,
  crop: { cropId: CropId.TURNIP, growthMs },
});
const field = { season: Season.SPRING, weather: Weather.SUNNY };
const plotsWith = (value) => new Map([['1,1', value]]);
const advance = (value, elapsedMs) => {
  const before = plotsWith(value);
  const plots = advancePlots(before, elapsedMs, field);
  return { plots, changed: havePlotsChanged(before, plots) };
};

test('a planta cresce somente enquanto a terra está molhada', () => {
  const dry = advance(plot(0), stageMs);
  const partlyWet = advance(plot(stageMs / 2), stageMs);

  assert.equal(dry.plots.get('1,1').crop.growthMs, 0);
  assert.equal(partlyWet.plots.get('1,1').crop.growthMs, stageMs / 2);
  assert.equal(isWet(partlyWet.plots.get('1,1')), false);
});

test('a planta avança um estágio por vez até amadurecer', () => {
  const stages = Array.from({ length: LAST_STAGE + 2 }, (_, index) =>
    resolveStage({ cropId: CropId.TURNIP, growthMs: stageMs * index }),
  );

  assert.deepEqual(stages, [0, 1, 2, 3, LAST_STAGE]);
  assert.equal(resolveStage({ cropId: CropId.TURNIP, growthMs: stageMs - 1 }), 0);
});

test('avisa mudança visual ao trocar de estágio ou secar, e só então', () => {
  assert.equal(advance(plot(MOISTURE_MS), 10).changed, false);
  assert.equal(advance(plot(MOISTURE_MS, stageMs - 5), 10).changed, true);
  assert.equal(advance(plot(5), 10).changed, true);
  assert.equal(advance(plot(0), 10).changed, false);
});

test('a terra molhada sem planta também seca', () => {
  const { plots } = advance({ moistureMs: 10, crop: null }, 20);

  assert.deepEqual(plots.get('1,1'), { moistureMs: 0, crop: null });
});

test('o avanço não altera o estado anterior', () => {
  const before = plotsWith(plot(MOISTURE_MS));
  advancePlots(before, 1000, field);

  assert.deepEqual(before, plotsWith(plot(MOISTURE_MS)));
});

test('só preparar, molhar, secar, plantar e mudar de estágio contam como mudança', () => {
  const plotsWith = (plot) => new Map([['1,1', plot]]);
  const crop = { cropId: CropId.TURNIP, growthMs: 0 };
  const dry = plotsWith({ moistureMs: 0, crop: null });
  const wet = plotsWith({ moistureMs: 900, crop });

  assert.equal(havePlotsChanged(new Map(), dry), true);
  assert.equal(havePlotsChanged(dry, wet), true);
  assert.equal(havePlotsChanged(dry, new Map([['2,2', dry.get('1,1')]])), true);
  assert.equal(havePlotsChanged(wet, plotsWith({ moistureMs: 0, crop })), true);
  assert.equal(havePlotsChanged(wet, plotsWith({ moistureMs: 100, crop })), false);
});
