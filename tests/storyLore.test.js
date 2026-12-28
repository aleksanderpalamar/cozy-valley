import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Doing } from '../src/domain/agendaBlocks.js';
import { ringBell } from '../src/domain/bell.js';
import { findNextChapter, listChapters } from '../src/domain/chapters.js';
import { CONDITIONS, isMet, resolvePage } from '../src/domain/conditions.js';
import { QUEST_LINES } from '../src/domain/dialogueLines.js';
import { inspectPoint, learnFacts } from '../src/domain/exploration.js';
import { createGameState } from '../src/domain/gameState.js';
import { HABITS } from '../src/domain/habits.js';
import { ItemId } from '../src/domain/items.js';
import { SpeciesId } from '../src/domain/livestock.js';
import { BOOK_LINES } from '../src/domain/lore/bookLines.js';
import { LessonId } from '../src/domain/library/libraryIds.js';
import { CHAPTERS } from '../src/domain/lore/chapters.js';
import { CHOICES } from '../src/domain/lore/choices.js';
import { CHRONOLOGY } from '../src/domain/lore/chronology.js';
import { FACTS, FactId } from '../src/domain/lore/facts.js';
import { KNOWLEDGE, findSubjects } from '../src/domain/lore/knowledge.js';
import { MOMENTS } from '../src/domain/lore/moments.js';
import { PROFILES } from '../src/domain/lore/profiles.js';
import { STORY_LINES } from '../src/domain/lore/storyLines.js';
import { FIRST_TOLL_PAGES, HANGING_TEXT, TOLL_PAGES } from '../src/domain/lore/bellPages.js';
import { HOST_GREETINGS, TABLE_LINES } from '../src/domain/lore/tableLines.js';
import { MealTime } from '../src/domain/dining/mealTimes.js';
import { ChapterId, ChoiceId, MomentId } from '../src/domain/lore/storyIds.js';
import { TODAY_PAGE } from '../src/domain/lore/todayPage.js';
import { NPC_AGENDAS } from '../src/domain/npcSchedules.js';
import { NPCS, NpcId } from '../src/domain/npcs.js';
import { advanceClimate } from '../src/domain/climate/climate.js';
import { resolveEncounter, seeClue } from '../src/domain/legends/folklore.js';
import { SignKind, findSigns } from '../src/domain/legends/signs.js';
import { ENCOUNTERS } from '../src/domain/lore/legends/encounters.js';
import { RegionId } from '../src/domain/regionIds.js';
import { YEAR_DAYS } from '../src/domain/time/calendar.js';
import { POINTS, PointId } from '../src/domain/points.js';
import { QUESTS, QuestId, QuestStatus, canDeliver, resolveQuestStatus } from '../src/domain/quests.js';
import { hearChapter, isDecided, keepMoment, makeChoice } from '../src/domain/story.js';
import { DayPeriod } from '../src/domain/time/dayPeriod.js';
import { EVERYDAY_MOMENTS } from './support/everydayMoments.js';

const npcIds = Object.values(NpcId);
const chapters = Object.values(CHAPTERS);
const pages = Object.values(POINTS).flatMap((point) => point.pages);
const conditions = [
  ...chapters.map(({ when }) => when),
  ...Object.values(QUESTS).flatMap(({ requires, goal }) => [requires, ...(goal ? [goal.when] : [])]),
  ...Object.values(STORY_LINES).flatMap((lines) => lines.map(({ when }) => when)),
  ...Object.values(BOOK_LINES).flatMap((lines) => lines.map(({ when }) => when)),
  ...pages.map(({ when = {} }) => when),
  ...HABITS.map(({ when }) => when),
  ...[...HOST_GREETINGS, ...TABLE_LINES].map(({ when }) => when),
  ...TOLL_PAGES.map(({ when = {} }) => when),
  TODAY_PAGE.when,
];
const storyTexts = () => [
  ...chapters.flatMap((chapter) => [...chapter.pages, chapter.summary]),
  ...Object.values(CHOICES).flatMap(({ answers }) => Object.values(answers).map(({ reply }) => reply)),
  ...Object.values(STORY_LINES).flatMap((lines) => lines.map(({ text }) => text)),
  ...pages.map(({ text }) => text),
  HANGING_TEXT,
  ...FIRST_TOLL_PAGES,
  ...TOLL_PAGES.map(({ text }) => text),
];

test('cada identificador tem conteúdo, e cada conteúdo tem identificador', () => {
  assert.deepEqual(Object.keys(CHAPTERS).sort(), Object.values(ChapterId).sort());
  assert.deepEqual(Object.keys(CHOICES).sort(), Object.values(ChoiceId).sort());
  assert.deepEqual(Object.keys(MOMENTS).sort(), Object.values(MomentId).sort());
  assert.deepEqual(Object.keys(PROFILES).sort(), [...npcIds].sort());
  assert.deepEqual(Object.keys(POINTS).sort(), Object.values(PointId).sort());
  assert.deepEqual(Object.keys(QUEST_LINES).sort(), Object.values(QuestId).sort());
});

test('toda condição usa nomes e referências que existem', () => {
  const catalogs = {
    facts: FactId,
    completed: QuestId,
    active: QuestId,
    heard: ChapterId,
    decided: ChoiceId,
    moments: MomentId,
    periods: DayPeriod,
    mealTimes: MealTime,
    dishes: ItemId,
    knows: LessonId,
    misses: LessonId,
  };
  conditions.forEach((when) =>
    Object.entries(when).forEach(([condition, value]) => {
      assert.ok(CONDITIONS.includes(condition), condition);
      if (condition === 'chose') {
        Object.entries(value).forEach(([choiceId, answerId]) =>
          assert.ok(CHOICES[choiceId].answers[answerId], `${choiceId} ${answerId}`),
        );
      }
      if (!(condition in catalogs)) return;
      value.forEach((id) => assert.ok(Object.values(catalogs[condition]).includes(id), id));
    }),
  );
});

test('cada morador tem uma trajetória própria, com dúvida, escolha e um jeito de ver o tempo', () => {
  npcIds.forEach((npcId) => {
    const own = listChapters(npcId).filter(({ isAside }) => !isAside);
    assert.ok(own.length >= 4, npcId);
    assert.ok(own.some(({ choiceId }) => choiceId !== null), npcId);
    assert.ok(STORY_LINES[npcId].length >= 4, npcId);
    ['appearance', 'roots', 'values', 'goal', 'conflict', 'care', 'time'].forEach((field) =>
      assert.ok(PROFILES[npcId][field], `${npcId} ${field}`),
    );
  });
  assert.equal(new Set(npcIds.map((npcId) => PROFILES[npcId].time)).size, npcIds.length);
});

test('toda escolha tem respostas diferentes, e a resposta ao morador é lembrada depois', () => {
  Object.values(CHOICES).forEach(({ answers }) => {
    const replies = Object.values(answers).map(({ reply }) => reply);
    assert.ok(replies.length >= 2);
    assert.equal(new Set(replies).size, replies.length);
  });
  chapters
    .filter(({ choiceId, isAside }) => choiceId !== null && !isAside)
    .forEach(({ npcId, choiceId }) =>
      Object.keys(CHOICES[choiceId].answers).forEach((answerId) =>
        assert.ok(
          STORY_LINES[npcId].some(({ when }) => when.chose?.[choiceId] === answerId),
          `${choiceId} ${answerId}`,
        ),
      ),
    );
});

test('nenhum texto da história se repete nem vira um bloco comprido', () => {
  const texts = storyTexts();
  assert.equal(new Set(texts).size, texts.length);
  texts.forEach((text) => assert.ok(text.length <= 330, `${text.length}: ${text}`));
});

const SECRETS = Object.freeze([
  { word: /Vésper/, factId: FactId.LAST_NAME },
  { word: /Ano Seco/, factId: FactId.DRY_YEAR },
  { word: /badalo/, factId: FactId.SILENT_BELL },
]);
const findChoiceRequirements = (choiceId) =>
  [...chapters, ...pages]
    .filter((source) => source.choiceId === choiceId)
    .flatMap(({ when, facts = [] }) => [...requirementsOf(when), ...facts]);
const requirementsOf = (when = {}) => {
  const quests = [...(when.completed ?? []), ...(when.active ?? [])].flatMap((questId) => [
    ...requirementsOf(QUESTS[questId].requires),
    ...QUESTS[questId].reward.facts,
  ]);
  const heard = (when.heard ?? []).flatMap((id) => [
    ...requirementsOf(CHAPTERS[id].when),
    ...CHAPTERS[id].facts,
  ]);
  const chosen = Object.keys(when.chose ?? {}).flatMap(findChoiceRequirements);
  return [...(when.facts ?? []), ...quests, ...heard, ...chosen];
};
const reveals = (facts, factId) =>
  facts.includes(factId) ||
  (factId === FactId.SILENT_BELL &&
    [FactId.GRANDFATHER_LETTER, FactId.LAST_NAME].some((known) => facts.includes(known))) ||
  (factId === FactId.LAST_NAME && facts.includes(FactId.FARM_ROOTS));

test('ninguém menciona um segredo que você ainda não descobriu', () => {
  const guarded = [
    ...chapters.flatMap(({ when, facts, pages: texts }) => texts.map((text) => ({ text, known: [...requirementsOf(when), ...facts] }))),
    ...npcIds.flatMap((npcId) => STORY_LINES[npcId].map(({ text, when }) => ({ text, known: requirementsOf(when) }))),
    ...Object.values(POINTS).flatMap(({ facts, pages: texts }) => texts.map(({ text, when }) => ({ text, known: [...facts, ...requirementsOf(when)] }))),
    ...Object.values(POINTS).flatMap(({ leaves, facts }) => (leaves ?? []).flat().map(({ text, when }) => ({ text, known: [...facts, ...requirementsOf(when)] }))),
    ...npcIds.flatMap((npcId) => Object.entries(KNOWLEDGE[npcId]).flatMap(([factId, { pages: texts }]) => texts.map(({ text, when }) => ({ text, known: [factId, ...requirementsOf(when)] })))),
    ...CHRONOLOGY.map(({ text, facts }) => ({ text, known: facts })),
  ];
  guarded.forEach(({ text, known }) =>
    SECRETS.filter(({ word }) => word.test(text)).forEach(({ factId }) =>
      assert.ok(reveals(known, factId), `${factId}: ${text}`),
    ),
  );
});

test('a cronologia está em ordem e cobre a fazenda, a vila e as regiões', () => {
  const years = CHRONOLOGY.map(({ yearsAgo }) => yearsAgo);
  assert.deepEqual(years, [...years].sort((first, second) => second - first));
  assert.equal(new Set(CHRONOLOGY.map(({ id }) => id)).size, CHRONOLOGY.length);
  CHRONOLOGY.forEach(({ facts }) => facts.forEach((factId) => assert.ok(FACTS[factId], factId)));
  const yearOf = (id) => CHRONOLOGY.find((event) => event.id === id).yearsAgo;
  assert.ok(yearOf('dry-year') - yearOf('spring-stones') === 1);
  assert.ok(yearOf('spring-stones') - 11 > yearOf('last-walk'));
});

test('dá para viver toda a história no próprio ritmo, sem missão impossível', () => {
  let state = {
    ...createGameState(),
    metNpcs: npcIds,
    homestead: { buildings: [], animals: [{ speciesId: SpeciesId.HEN }], lastId: 0 },
  };
  state.inventory = [{ itemId: ItemId.FISHING_ROD, quantity: 1 }, ...Array(23).fill(null)];
  const answerFirst = (choiceId) =>
    (state = makeChoice(state, choiceId, Object.keys(CHOICES[choiceId].answers)[0]));
  const exploreEverything = () =>
    Object.values(PointId).forEach((pointId) => {
      const { choiceId = null, momentId = null } = resolvePage(state, POINTS[pointId].pages);
      const { itemId, ...result } = inspectPoint(state, pointId);
      state = { ...result.state, inventory: state.inventory };
      if (choiceId !== null) answerFirst(choiceId);
      if (momentId !== null) state = keepMoment(state, momentId);
    });
  const followSigns = () =>
    Object.values(RegionId).forEach((regionId) =>
      findSigns(state, regionId).forEach(({ signKind, signId }) => {
        if (signKind === SignKind.CLUE) state = seeClue(state, signId);
        if (signKind !== SignKind.ENCOUNTER) return;
        state = resolveEncounter(state, signId, Object.keys(ENCOUNTERS[signId].answers)[0]);
      }),
    );
  const askEverything = (npcId) => {
    state = learnFacts(state, findSubjects(state, npcId));
  };
  const listenTo = (npcId) => {
    for (let next = findNextChapter(state, npcId); next !== null; next = findNextChapter(state, npcId)) {
      state = hearChapter(state, next.id);
      if (next.choiceId !== null) answerFirst(next.choiceId);
    }
  };
  const settleQuests = () =>
    Object.values(QuestId).forEach((questId) => {
      const status = resolveQuestStatus(state, questId);
      if (status === QuestStatus.AVAILABLE) state.quests = { ...state.quests, [questId]: QuestStatus.ACTIVE };
      if (resolveQuestStatus(state, questId) !== QuestStatus.ACTIVE) return;
      if (QUESTS[questId].goal !== null && !canDeliver(state, questId)) return;
      state.quests = { ...state.quests, [questId]: QuestStatus.COMPLETED };
      state = learnFacts(state, QUESTS[questId].reward.facts);
    });

  const ringWithClapper = () => {
    const inventory = [{ itemId: ItemId.BELL_TONGUE, quantity: 1 }, ...state.inventory.slice(1)];
    state = { ...ringBell({ ...state, inventory }).state, inventory: state.inventory };
  };

  for (let halfDay = 0; halfDay < 60; halfDay += 1) {
    const hour = [6, 18, 21][halfDay % 3];
    state = { ...state, clock: { day: 1 + Math.floor(halfDay / 3), minutes: hour * 60 } };
    exploreEverything();
    followSigns();
    if (halfDay === 0) ringWithClapper();
    npcIds.forEach((npcId) => {
      askEverything(npcId);
      listenTo(npcId);
    });
    settleQuests();
  }
  for (let day = 21; day <= YEAR_DAYS; day += 1) {
    const climate = advanceClimate(state.climate, state.calendar, day);
    [12, 16, 21].forEach((hour) => {
      state = { ...state, climate, clock: { day, minutes: hour * 60 } };
      exploreEverything();
    });
  }

  assert.deepEqual(chapters.filter(({ id }) => !(id in state.story.heard)).map(({ id }) => id), []);
  assert.deepEqual(state.exploration.facts.toSorted(), Object.values(FactId).sort());
  assert.deepEqual(state.story.moments.toSorted(), EVERYDAY_MOMENTS);
  Object.values(QuestId).forEach((questId) => assert.equal(state.quests[questId], QuestStatus.COMPLETED, questId));
  assert.equal(isMet(state, TODAY_PAGE.when), true);
  Object.values(ChoiceId)
    .filter((choiceId) => choiceId !== ChoiceId.TODAY_PAGE)
    .forEach((choiceId) => assert.equal(isDecided(state, choiceId), true, choiceId));
});

test('nenhum capítulo exige horário, e quem trabalha também descansa', () => {
  chapters.forEach(({ id, when }) => assert.equal(when.periods, undefined, id));
  npcIds.forEach((npcId) =>
    assert.ok(NPC_AGENDAS[npcId].some(({ doing }) => doing === Doing.LEISURE || doing === Doing.MEAL), npcId),
  );
});

test('missões de vínculo não pagam: valem pelo que acontece', () => {
  Object.values(QUESTS)
    .filter(({ goal }) => goal !== null && goal.when.facts === undefined)
    .forEach(({ reward }) => {
      assert.equal(reward.coins, 0);
      assert.deepEqual(reward.items, []);
    });
});

test('a referência narrativa acompanha o que está no jogo', () => {
  const book = readFileSync(new URL('../docs/lore.md', import.meta.url), 'utf8');
  const expected = [
    ...npcIds.map((npcId) => NPCS[npcId].name),
    ...Object.values(FACTS).map(({ title }) => title),
    ...Object.values(QUESTS).map(({ title }) => title),
    ...CHRONOLOGY.map(({ title }) => title),
    ...Object.values(MOMENTS).map(({ title }) => title),
    ...chapters.map(({ title }) => title),
  ];
  expected.forEach((title) => assert.ok(book.includes(title), title));
});
