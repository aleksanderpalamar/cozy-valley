import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { HABITS, findHabits } from '../src/domain/habits.js';
import { ChoiceId } from '../src/domain/lore/storyIds.js';
import { isAtHome, placeNpc } from '../src/domain/npcDay.js';
import { NPC_AGENDAS } from '../src/domain/npcSchedules.js';
import { NpcId } from '../src/domain/npcs.js';
import { QuestId, QuestStatus } from '../src/domain/quests.js';
import { RegionId } from '../src/domain/regionIds.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { advanceClock, toGameTime } from '../src/domain/time/clock.js';
import { atTime } from '../src/domain/time/timeConfig.js';
import { createVillagerCrowd } from '../src/village/villagerCrowd.js';

const at = (hours) => ({ day: 4, minutes: atTime(hours) });
const reconciled = { ...createGameState(), quests: { [QuestId.TABLE]: QuestStatus.COMPLETED } };
const brave = { ...createGameState() };
brave.story = { ...brave.story, choices: { [ChoiceId.FIRST_STEP]: 'go' } };

test('sem as histórias, a rotina é a de sempre', () => {
  assert.deepEqual(findHabits(createGameState()), []);
});

test('depois do convite, Cora e Pingo almoçam na cantina com a Amora', () => {
  const habits = findHabits(reconciled);
  let clock = at(11.9);
  const crowd = createVillagerCrowd({ regionId: RegionId.CANTINA, clock, habits: () => habits });
  const meetings = new Set();
  for (let step = 0; step < 90 * 4; step += 1) {
    clock = advanceClock(clock, toGameTime(250));
    crowd.advance(clock, 250, null);
    crowd.meetings.forEach((pair) => meetings.add([...pair].sort().join()));
  }
  assert.ok(meetings.has([NpcId.AMORA, NpcId.CORA].sort().join()));
  assert.equal(placeNpc(NpcId.PINGO, at(12.5), habits).regionId, RegionId.CANTINA);
  assert.equal(placeNpc(NpcId.CORA, at(14), habits).regionId, RegionId.BEACH);
});

test('quem decidiu dar o primeiro passo passa a noite na trilha', () => {
  assert.equal(placeNpc(NpcId.TICO, at(20)).regionId, RegionId.VILLAGE);
  const tico = placeNpc(NpcId.TICO, at(20), findHabits(brave));
  assert.equal(tico.regionId, RegionId.ROAD);
  assert.equal(isAtHome(tico), false);
});

test('todo hábito cabe na agenda e pisa em chão livre', () => {
  HABITS.forEach(({ npcId, blockIndex, stops }) => {
    assert.ok(NPC_AGENDAS[npcId][blockIndex], npcId);
    stops.forEach(({ regionId, column, row }) =>
      assert.equal(regionMapOf(regionId).solid[row][column], false, `${npcId} ${column},${row}`),
    );
  });
});
