import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolveConversation } from '../src/domain/conversation.js';
import { createGameState } from '../src/domain/gameState.js';
import { CARE_LINES } from '../src/domain/lore/careLines.js';
import { describeWaterScene } from '../src/domain/lore/waterScenes.js';
import { Need } from '../src/domain/needsConfig.js';
import { NpcId } from '../src/domain/npcs.js';
import { QUESTS } from '../src/domain/quests.js';
import { atTime } from '../src/domain/time/timeConfig.js';
import { WaterSourceId } from '../src/domain/waterSources.js';

const quests = Object.fromEntries(Object.keys(QUESTS).map((questId) => [questId, 'completed']));
const greet = (npcId, satiety, hydration) =>
  resolveConversation(
    {
      ...createGameState(),
      metNpcs: Object.values(NpcId),
      quests,
      needs: { satiety, hydration },
    },
    npcId,
  );

test('cada morador tem um jeito próprio de cuidar, com falas curtas e únicas', () => {
  const lines = Object.values(NpcId).flatMap((npcId) =>
    Object.values(Need).map((need) => CARE_LINES[npcId][need]),
  );
  assert.equal(new Set(lines).size, lines.length);
  lines.forEach((line) => assert.ok(line.length > 20 && line.length <= 330, line));
});

test('o morador percebe a necessidade mais baixa e continua oferecendo a mesma conversa', () => {
  Object.values(NpcId).forEach((npcId) => {
    const usual = greet(npcId, 90, 90);
    const hungry = greet(npcId, 10, 20);
    assert.equal(hungry.text, CARE_LINES[npcId].satiety, npcId);
    assert.equal(greet(npcId, 20, 10).text, CARE_LINES[npcId].hydration, npcId);
    assert.deepEqual(hungry.options, usual.options, npcId);
    assert.notEqual(usual.text, hungry.text);
  });
});

test('cada fonte tem uma cena de dia e outra de noite', () => {
  Object.values(WaterSourceId).forEach((sourceId) => {
    const day = describeWaterScene(sourceId, { day: 1, minutes: atTime(12) });
    assert.notEqual(day, describeWaterScene(sourceId, { day: 1, minutes: atTime(23) }));
  });
});
