import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SHORTCUT_RUBBLE, WayKind, describeCaveLevel } from '../src/domain/cave/caveGuide.js';
import { CAVE_LEVELS } from '../src/domain/cave/caveLevels.js';
import { visitRegion } from '../src/domain/exploration.js';
import { createGameState } from '../src/domain/gameState.js';
import { ItemId } from '../src/domain/items.js';
import { strikeNode } from '../src/domain/harvesting.js';
import { learn } from '../src/domain/library/learning.js';
import { LessonId } from '../src/domain/library/libraryIds.js';
import { Prop } from '../src/domain/props.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { RegionId } from '../src/domain/regions.js';
import { describeCaveSign, findDepositAt } from '../src/mining/describeCaveSign.js';

const visiting = (...regionIds) => regionIds.reduce(visitRegion, createGameState());
const kindsIn = (state, regionId) => describeCaveLevel(state, regionId).ways.map(({ kind }) => kind);
const everywhere = visiting(RegionId.RUINS, ...CAVE_LEVELS.map(({ regionId }) => regionId));

test('a placa mostra o número, o nome e só os caminhos já conhecidos', () => {
  const state = visiting(RegionId.RUINS, RegionId.CAVE, RegionId.CAVE_GALLERIES);
  const sign = describeCaveSign(state, RegionId.CAVE_GALLERIES, null);
  assert.equal(sign.level, 'Nível 2 de 5');
  assert.equal(sign.name, 'Galerias Rochosas');
  assert.equal(sign.ways.length, 1);
  assert.match(sign.ways[0], /^↑ Subida: /);
  assert.equal(sign.ahead, null);
  assert.equal(describeCaveSign(state, RegionId.FARM, null), null);
});

test('em todo nível visitado a subida aparece', () => {
  CAVE_LEVELS.forEach(({ regionId }) => assert.ok(kindsIn(everywhere, regionId).includes(WayKind.UP), regionId));
});

test('o túnel da praia aparece no primeiro nível assim que a praia é conhecida', () => {
  assert.ok(!kindsIn(everywhere, RegionId.CAVE).includes(WayKind.ACROSS));
  assert.ok(kindsIn(visitRegion(everywhere, RegionId.BEACH), RegionId.CAVE).includes(WayKind.ACROSS));
});

test('a passagem entre as galerias e as cavernas só aparece depois de aberta', () => {
  const { regionId } = SHORTCUT_RUBBLE;
  assert.ok(!kindsIn(everywhere, regionId).includes(WayKind.ACROSS));
  const opened = strikeNode(everywhere, {
    regionId, map: regionMapOf(regionId), target: SHORTCUT_RUBBLE, itemId: ItemId.PICKAXE, strikes: 9,
  });
  assert.equal(opened.prop.type, Prop.RUBBLE);
  assert.ok(kindsIn(opened.state, regionId).includes(WayKind.ACROSS));
  assert.ok(kindsIn(opened.state, RegionId.CAVE_GALLERIES).includes(WayKind.ACROSS));
});

test('quem chega pela passagem sempre vê por onde voltar', () => {
  const state = visiting(RegionId.RUINS, RegionId.CAVE, RegionId.CAVE_GALLERIES, RegionId.CAVE_DEPTHS);
  assert.deepEqual(kindsIn(state, RegionId.CAVE_DEPTHS), [WayKind.ACROSS]);
});

test('um depósito desconhecido se descreve pela forma e diz onde estudar', () => {
  const map = regionMapOf(RegionId.CAVE_GALLERIES);
  const vein = map.props.find(({ type }) => type === Prop.IRON_VEIN);
  assert.equal(findDepositAt(map, vein), vein);
  assert.equal(findDepositAt(map, { column: 28, row: 34 }), null);
  const unknown = describeCaveSign(everywhere, RegionId.CAVE_GALLERIES, vein).ahead;
  assert.match(unknown.name, /Não sei o nome.*ferrugem/);
  assert.match(unknown.hint, /Rochas, cristais e metais/);
  const known = describeCaveSign(learn(everywhere, LessonId.MINERALS), RegionId.CAVE_GALLERIES, vein).ahead;
  assert.deepEqual(known, { name: 'Veio de ferro', hint: null });
});
