import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { SEASON_WEATHER, Weather } from '../src/domain/climate/weatherConfig.js';
import { cozinessOf } from '../src/domain/climate/coziness.js';
import { CLEAR_AIR } from '../src/domain/climate/atmosphere.js';
import { shadeTint } from '../src/domain/climate/skyTint.js';
import { createGameState } from '../src/domain/gameState.js';
import { Season } from '../src/domain/time/calendar.js';
import { atTime } from '../src/domain/time/timeConfig.js';
import { EffectsMode, createVisualEffects, describeEffects } from '../src/effects/visualEffects.js';
import { describeClockSky } from '../src/hud/clockSky.js';

const SEASONS = Object.values(Season);
const assetPath = (name) => new URL(`../public/assets/${name}`, import.meta.url);
const readSize = (name) => {
  const png = readFileSync(assetPath(name));
  return [png.readUInt32BE(16), png.readUInt32BE(20)];
};
const createStorage = () => {
  const values = new Map();
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
};

test('as folhas de cada estação têm o mesmo recorte da folha original', () => {
  SEASONS.forEach((season) => assert.deepEqual(readSize(`props-${season}.png`), readSize('props.png')));
  SEASONS.slice(1).forEach((season) =>
    assert.deepEqual(readSize(`terrain-${season}.png`), readSize('terrain.png')),
  );
});

test('dia nublado escurece pouco e nunca atrapalha a leitura do mapa', () => {
  SEASONS.forEach((season) => {
    const noon = shadeTint([255, 255, 255], { cover: 1, season });
    assert.ok(noon.every((channel) => channel >= 190 && channel <= 255), `${season}: ${noon}`);
  });
  assert.deepEqual(shadeTint([255, 255, 255], { cover: 0, season: Season.SPRING }), [255, 255, 255]);
});

test('a lareira aquece mais no inverno e nos dias de chuva', () => {
  assert.equal(cozinessOf(CLEAR_AIR, Season.SUMMER), 0);
  assert.ok(cozinessOf(CLEAR_AIR, Season.WINTER) > 0.5);
  assert.ok(cozinessOf({ ...CLEAR_AIR, rain: 1 }, Season.SPRING) > 0.5);
});

test('o relógio mostra as nuvens e a chuva do momento', () => {
  const state = createGameState();
  const blocks = Array.from({ length: 3 }, () => ({ weather: Weather.RAIN, intensity: 0.9 }));
  const rainy = { ...state, clock: { day: 1, minutes: atTime(12) }, climate: { ...state.climate, today: { day: 1, blocks } } };
  const { sun, rain, snow, cover } = describeClockSky(rainy);
  assert.deepEqual([sun, rain, snow, cover], ['1', '0.900', '0.000', '0.950']);
});

test('os efeitos respeitam o aparelho e lembram a escolha', () => {
  const storage = createStorage();
  assert.equal(createVisualEffects(() => storage).mode, EffectsMode.FULL);
  assert.equal(createVisualEffects(() => storage, { prefersCalm: true }).isReduced, true);
  createVisualEffects(() => storage).setMode(EffectsMode.REDUCED);
  assert.equal(createVisualEffects(() => storage).isReduced, true);
  createVisualEffects(() => storage).setMode('close');
  assert.equal(createVisualEffects(() => storage).isReduced, true);
  const blocked = createVisualEffects(() => {
    throw new Error('sem armazenamento');
  });
  blocked.setMode(EffectsMode.REDUCED);
  assert.equal(blocked.isReduced, true);
  assert.match(describeEffects(EffectsMode.REDUCED, 'close').options[1].label, /✔ Reduzidos/);
});

test('as chances de cada estação são positivas e a neve é só do inverno', () => {
  SEASONS.forEach((season) => assert.ok(Object.values(SEASON_WEATHER[season]).every((chance) => chance > 0)));
  assert.deepEqual(SEASONS.filter((season) => Weather.SNOW in SEASON_WEATHER[season]), [Season.WINTER]);
});
