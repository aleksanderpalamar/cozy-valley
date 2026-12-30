import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { readHaze, readUnderwater } from '../src/domain/illumination/underwaterLight.js';
import { findSunwells } from '../src/domain/illumination/sunwells.js';
import { REGIONS } from '../src/domain/regions.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { SEABED_IDS } from '../src/domain/sea/seaPlaces.js';
import { SHAFT_SIZE, WEB_SIZE, shaftAt, webAt } from '../src/sea/art/lightPatterns.js';

const at = (hour, weather = null) => {
  const state = createGameState();
  const climate = weather === null ? state.climate : { ...state.climate, weather };
  return { ...state, climate, clock: { day: 1, minutes: hour * 60 } };
};
const depths = SEABED_IDS.map((regionId) => REGIONS[regionId].depth);
const isFalling = (values) => values.every((value, index) => index === 0 || value < values[index - 1]);

test('quanto mais fundo, menos luz, e o vermelho some primeiro', () => {
  const noon = depths.map((depth) => readUnderwater(at(12), depth));
  [0, 1, 2].forEach((channel) => assert.ok(isFalling(noon.map(({ tint }) => tint[channel]))));
  noon.forEach(({ tint: [red, green, blue] }) => assert.ok(red < green && red < blue));
  ['caustics', 'beams'].forEach((key) => assert.ok(isFalling(noon.map((light) => light[key])), key));
});

test('mesmo no fundo e de noite, ainda dá para enxergar o chão', () => {
  [0, 12, 23].forEach((hour) =>
    depths.forEach((depth) => {
      const { tint } = readUnderwater(at(hour), depth);
      assert.ok(Math.max(...tint) > 0.16, `${hour}h ${depth} m`);
      assert.ok(readHaze(at(hour), depth).alpha <= 0.4);
    }),
  );
});

test('a luz do fundo acompanha o sol, a lua e pede lanterna quando escurece', () => {
  const [noon, dusk, night] = [12, 17.5, 23].map((hour) => readUnderwater(at(hour), 9));
  assert.ok(noon.beams > dusk.beams && noon.beams > night.beams && night.beams >= 0);
  assert.deepEqual([noon.isDim, night.isDim], [false, true]);
  assert.notDeepEqual(noon.color, night.color);
});

test('os feixes nascem espalhados e só onde a água é livre', () => {
  SEABED_IDS.forEach((regionId) => {
    const map = regionMapOf(regionId);
    const wells = findSunwells(map);
    assert.ok(wells.length > 0 && wells.length < 60, `${regionId} ${wells.length}`);
    wells.forEach(({ x, y }) => assert.equal(map.solid[y / 16][Math.floor(x / 16)], false));
    assert.deepEqual(findSunwells(map), wells);
  });
});

test('os desenhos de luz ficam entre apagado e aceso, e a rede tem trechos calmos', () => {
  const web = Array.from({ length: WEB_SIZE.width * WEB_SIZE.height }, (_, index) =>
    webAt(index % WEB_SIZE.width, Math.floor(index / WEB_SIZE.width)),
  );
  assert.ok(web.every((value) => value >= 0 && value <= 1));
  assert.ok(web.filter((value) => value === 0).length > web.length * 0.3);
  [0, 40, 95].forEach((x) => [0, 100, 199].forEach((y) => assert.ok(shaftAt(x, y) >= 0 && shaftAt(x, y) <= 1)));
  assert.equal(shaftAt(0, SHAFT_SIZE.height - 1), 0);
});
