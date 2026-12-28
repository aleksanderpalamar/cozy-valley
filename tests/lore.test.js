import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NPC_LINES, QUEST_LINES } from '../src/domain/dialogueLines.js';
import { Doing } from '../src/domain/agendaBlocks.js';
import { listChapters } from '../src/domain/chapters.js';
import { CHAPTERS } from '../src/domain/lore/chapters.js';
import { CHOICES } from '../src/domain/lore/choices.js';
import { STORY_LINES } from '../src/domain/lore/storyLines.js';
import { DAY_LINES } from '../src/domain/lore/dayLines.js';
import { FACTS, FactId } from '../src/domain/lore/facts.js';
import { KNOWLEDGE, Stance } from '../src/domain/lore/knowledge.js';
import { RELATIONS, RelationKind, findRelations } from '../src/domain/lore/relations.js';
import { NPCS, NpcId } from '../src/domain/npcs.js';
import { NPC_AGENDAS } from '../src/domain/npcSchedules.js';
import { POINTS } from '../src/domain/points.js';
import { QUESTS } from '../src/domain/quests.js';

const npcIds = Object.values(NpcId);
const nameOf = (npcId) => NPCS[npcId].name.replace('Dona ', '');
const repliesTo = (choiceId) =>
  choiceId === null ? [] : Object.values(CHOICES[choiceId].answers).map(({ reply }) => reply);
const textsOf = (npcId) => [
  NPC_LINES[npcId].intro,
  ...NPC_LINES[npcId].idle.map(({ text }) => text),
  ...Object.values(KNOWLEDGE[npcId]).flatMap(({ pages }) => pages.map(({ text }) => text)),
  ...Object.values(DAY_LINES[npcId]),
  ...findRelations(npcId).flatMap(({ view, later }) => (later ? [view, later.view] : [view])),
  ...STORY_LINES[npcId].map(({ text }) => text),
  ...listChapters(npcId).flatMap(({ title, pages, choiceId }) => [title, ...pages, ...repliesTo(choiceId)]),
  ...Object.entries(QUESTS)
    .filter(([, { giver }]) => giver === npcId)
    .flatMap(([questId]) => Object.values(QUEST_LINES[questId])),
];

test('todo morador tem profissão, interesse, falas, agenda e conhecimentos', () => {
  npcIds.forEach((npcId) => {
    const { name, role, interest } = NPCS[npcId];
    assert.ok(name && role && interest, npcId);
    assert.ok(NPC_LINES[npcId].idle.length >= 3, npcId);
    assert.ok(NPC_AGENDAS[npcId].length > 0, npcId);
    assert.ok(Object.keys(KNOWLEDGE[npcId]).length >= 3, npcId);
  });
  assert.equal(new Set(npcIds.map((npcId) => NPCS[npcId].name)).size, npcIds.length);
});

test('todo morador sabe contar o que faz em cada parte do dia', () => {
  npcIds.forEach((npcId) =>
    Object.values(Doing).forEach((doing) => assert.ok(DAY_LINES[npcId][doing], `${npcId} ${doing}`)),
  );
});

test('ninguém vive isolado e cada relação é vista pelos dois lados', () => {
  npcIds.forEach((npcId) => assert.ok(findRelations(npcId).length >= 2, npcId));
  RELATIONS.forEach(({ between, views }) => {
    assert.equal(new Set(between).size, 2);
    assert.deepEqual(Object.keys(views).sort(), [...between].sort());
  });
  const pairs = RELATIONS.map(({ between }) => [...between].sort().join());
  assert.equal(new Set(pairs).size, pairs.length);
  assert.deepEqual(
    [...new Set(RELATIONS.map(({ kind }) => kind))].sort(),
    Object.values(RelationKind).sort(),
  );
});

test('um morador só fala de quem conhece', () => {
  npcIds.forEach((npcId) => {
    const known = findRelations(npcId).map((relation) => relation.npcId);
    npcIds
      .filter((otherId) => otherId !== npcId && !known.includes(otherId))
      .forEach((otherId) => {
        const mention = textsOf(npcId).find((text) => text.includes(nameOf(otherId)));
        assert.equal(mention, undefined, `${npcId} cita ${otherId}`);
      });
  });
});

test('ao falar de alguém, o morador diz de quem está falando', () => {
  npcIds.forEach((npcId) =>
    findRelations(npcId).forEach(({ npcId: otherId, view }) =>
      assert.ok(view.includes(nameOf(otherId)), `${npcId} → ${otherId}`),
    ),
  );
});

test('opiniões contrárias sobre um fato são declaradas, não acidentais', () => {
  const stancesOn = (factId) =>
    npcIds.flatMap((npcId) => KNOWLEDGE[npcId][factId]?.stance ?? []);
  npcIds.forEach((npcId) =>
    Object.entries(KNOWLEDGE[npcId]).forEach(([factId, { stance }]) => {
      assert.ok(factId in FACTS, factId);
      assert.ok(Object.values(Stance).includes(stance));
    }),
  );
  const disputed = Object.values(FactId).filter((factId) => {
    const stances = stancesOn(factId);
    return stances.includes(Stance.DOUBTS) && stances.some((stance) => stance !== Stance.DOUBTS);
  });
  assert.ok(disputed.length >= 2);
  Object.values(FactId).forEach((factId) => assert.ok(stancesOn(factId).length >= 2, factId));
});

test('todo mistério pode ser descoberto explorando ou conversando', () => {
  const sources = new Set([
    ...Object.values(POINTS).flatMap(({ facts }) => facts),
    ...Object.values(QUESTS).flatMap(({ reward }) => reward.facts),
    FactId.BELL_VOICE,
    FactId.GENTLE_LIGHT,
    ...Object.values(CHAPTERS).flatMap(({ facts }) => facts),
    ...npcIds.flatMap((npcId) =>
      Object.keys(KNOWLEDGE[npcId]).filter((factId) => KNOWLEDGE[npcId][factId].isVolunteered),
    ),
  ]);
  assert.deepEqual([...sources].sort(), Object.values(FactId).sort());
});

test('a maioria dos moradores não vende nem pede nada', () => {
  const givers = new Set(Object.values(QUESTS).map(({ giver }) => giver));
  const others = npcIds.filter((npcId) => !NPCS[npcId].isMerchant && !givers.has(npcId));
  assert.ok(others.length >= 3);
  assert.equal(npcIds.filter((npcId) => NPCS[npcId].isMerchant).length, 1);
});
