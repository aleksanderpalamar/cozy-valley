import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { Prop } from '../src/domain/props.js';
import { QuestId, QuestStatus } from '../src/domain/quests.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { RegionId } from '../src/domain/regions.js';
import { resolveLights } from '../src/domain/regionLights.js';

const completed = (questId) => ({
  ...createGameState(),
  quests: { [questId]: QuestStatus.COMPLETED },
});
const lightsOf = (regionId, state, type) =>
  resolveLights(regionMapOf(regionId), state).filter((light) => light.type === type);

test('as lâmpadas da gruta só acendem depois que o Breu recebe os cogumelos', () => {
  assert.equal(lightsOf(RegionId.CAVE, createGameState(), Prop.CAVE_LAMP).length, 0);
  assert.ok(lightsOf(RegionId.CAVE, completed(QuestId.TUNNEL), Prop.CAVE_LAMP).length >= 6);
});

test('os braseiros das ruínas e o farol respondem ao sino', () => {
  assert.equal(lightsOf(RegionId.RUINS, createGameState(), Prop.BRAZIER).length, 0);
  assert.equal(lightsOf(RegionId.RUINS, completed(QuestId.BELL), Prop.BRAZIER).length, 6);
  assert.equal(lightsOf(RegionId.BEACH, completed(QuestId.BELL), Prop.LIGHTHOUSE).length, 1);
});

test('os cristais iluminam a gruta desde o começo', () => {
  assert.ok(lightsOf(RegionId.CAVE, createGameState(), Prop.CRYSTAL).length >= 8);
});
