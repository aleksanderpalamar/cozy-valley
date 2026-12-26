import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CONDITIONS } from '../src/domain/conditions.js';
import { ClueId, EncounterId, LegendId, Manifestation } from '../src/domain/legends/legendIds.js';
import { LEGENDS } from '../src/domain/legends/catalog.js';
import { ACCOUNTS } from '../src/domain/lore/legends/accounts.js';
import { CLUES } from '../src/domain/lore/legends/clues.js';
import { ENCOUNTERS } from '../src/domain/lore/legends/encounters.js';
import { LEGEND_LINES } from '../src/domain/lore/legends/legendLines.js';
import { EMPTY_COVER_TEXT, LAST_PAGE_TEXT, PAGES } from '../src/domain/lore/legends/pages.js';
import { SOURCES } from '../src/domain/lore/legends/sources.js';
import { TRADITIONS } from '../src/domain/lore/legends/traditions.js';
import { LessonId } from '../src/domain/library/libraryIds.js';
import { NpcId } from '../src/domain/npcs.js';
import { composeLine } from '../src/domain/protagonist/composeLine.js';
import { GENDERS } from '../src/domain/protagonist/gender.js';
import { PronounKind, createPronouns } from '../src/domain/protagonist/pronouns.js';
import { createProtagonist } from '../src/domain/protagonist/protagonist.js';
import { narratorVoice } from '../src/domain/protagonist/voice.js';
import { QuestId } from '../src/domain/questIds.js';
import { ART_PALETTE } from '../src/library/art/inks.js';
import { drawSign } from '../src/legends/art/signTexture.js';

const LONGEST_TEXT = 330;
const answers = Object.values(ENCOUNTERS).flatMap((encounter) => Object.values(encounter.answers));
const lines = Object.values(LEGEND_LINES).flat();
const accountPages = Object.values(ACCOUNTS).flatMap(({ pages }) => pages);
const texts = [
  ...Object.values(CLUES).map(({ text }) => text),
  ...Object.values(ENCOUNTERS).map(({ text }) => text),
  ...answers.flatMap(({ reply, trace }) => [reply, trace]),
  ...accountPages.map(({ text }) => text),
  ...lines.map(({ text }) => text),
  ...Object.values(TRADITIONS).flatMap(({ variants, valley, hint }) => [...variants.map(({ text }) => text), valley, hint]),
  EMPTY_COVER_TEXT,
  LAST_PAGE_TEXT,
];
const conditions = [
  ...Object.values(CLUES).map(({ when }) => when),
  ...Object.values(ENCOUNTERS).map(({ when }) => when),
  ...Object.values(ACCOUNTS).map(({ when }) => when),
  ...accountPages.map(({ when }) => when),
  ...lines.map(({ when }) => when),
];

test('cada identificador tem conteúdo, e cada conteúdo tem identificador', () => {
  assert.deepEqual(Object.keys(CLUES).sort(), Object.values(ClueId).sort());
  assert.deepEqual(Object.keys(ENCOUNTERS).sort(), Object.values(EncounterId).sort());
  assert.deepEqual(Object.keys(LEGEND_LINES).sort(), Object.values(NpcId).sort());
  Object.entries(ACCOUNTS).forEach(([accountId, { npcId, legendId }]) =>
    assert.equal(accountId, `${npcId}-${legendId}`),
  );
});

test('as condições só usam nomes que existem', () => {
  const catalogs = { legends: LegendId, clues: ClueId, met: EncounterId, knows: LessonId, completed: QuestId };
  conditions.forEach((when) =>
    Object.entries(when).forEach(([condition, value]) => {
      assert.ok(CONDITIONS.includes(condition), condition);
      if (condition === 'answered') {
        Object.entries(value).forEach(([id, answerId]) => assert.ok(ENCOUNTERS[id].answers[answerId], answerId));
      }
      if (!(condition in catalogs)) return;
      value.forEach((id) => assert.ok(Object.values(catalogs[condition]).includes(id), id));
    }),
  );
});

test('os textos são curtos, diferentes entre si e sem susto, violência ou lição pronta', () => {
  assert.equal(new Set(texts).size, texts.length);
  texts.forEach((text) => {
    assert.ok(text.length <= LONGEST_TEXT, `${text.length}: ${text}`);
    assert.doesNotMatch(text, /sangue|morte|matar|matou|cadáver|esquelet|demôni|diab|inferno|maldi[tç]|fantasma|terror|arma\b|pecado|padre/i);
    assert.doesNotMatch(text, /a moral da história|aprenda que|a lição|você deve/i);
  });
});

test('nenhum texto culpa uma lenda pelo sumiço do avô nem adianta segredos', () => {
  texts.forEach((text) => {
    assert.doesNotMatch(text, /(Saci|Iara|Mula|Boitatá|Curupira|Corpo-Seco|Matinta|Cuca|Boto)[^.]*(levou|sumiu com|pegou|encantou)[^.]*avô/i);
    assert.doesNotMatch(text, /Vésper|Ano Seco|badalo|Noite sem Lume/);
  });
});

test('todas as respostas a um encontro são gentis, diferentes e lembradas por alguém', () => {
  Object.entries(ENCOUNTERS).forEach(([encounterId, { answers: options, clueId }]) => {
    assert.ok(Object.keys(options).length >= 3);
    assert.ok(CLUES[clueId].isPage, encounterId);
    Object.keys(options).forEach((answerId) =>
      assert.ok(lines.some(({ when }) => when.answered?.[encounterId] === answerId), `${encounterId} ${answerId}`),
    );
  });
});

test('cada encontro tem pista de texto, de imagem e de som', () => {
  const signs = [...Object.values(CLUES).filter(({ place }) => place), ...Object.values(ENCOUNTERS)];
  signs.forEach(({ caption, manifestation, label }) => {
    assert.ok(caption && label);
    assert.ok(Object.values(Manifestation).includes(manifestation));
  });
});

test('os sinais são desenhados só com cores da paleta', () => {
  const looks = [
    ...Object.entries(CLUES).filter(([, { place }]) => place).map(([signId]) => ({ signId })),
    ...Object.keys(ENCOUNTERS).map((signId) => ({ signId })),
    ...Object.entries(ENCOUNTERS).flatMap(([signId, encounter]) =>
      Object.keys(encounter.answers).map((answerId) => ({ signId, isTrace: true, answerId })),
    ),
  ];
  looks.forEach((look) => {
    const { cells, width, height } = drawSign(look);
    assert.ok(width <= 30 && height <= 20, look.signId);
    cells.filter((ink) => ink !== null).forEach((ink) => assert.ok(ink in ART_PALETTE, `${look.signId} ${ink}`));
  });
});

test('os textos funcionam com qualquer gênero e pronome', () => {
  const people = [
    ...GENDERS.map((gender) => createProtagonist({ name: 'Ari', gender })),
    createProtagonist({ name: 'Ari', pronouns: createPronouns(PronounKind.THEY) }),
  ];
  people.forEach((person) =>
    texts.forEach((text) => assert.doesNotMatch(composeLine(text, narratorVoice(person)), /[{}|]|undefined/)),
  );
});

test('a documentação registra cada lenda, fonte e região futura', () => {
  const guide = readFileSync(new URL('../docs/lendas.md', import.meta.url), 'utf8');
  Object.values(LEGENDS).forEach(({ title }) => assert.ok(guide.includes(title), title));
  Object.values(SOURCES).forEach(({ title }) => assert.ok(guide.includes(title), title));
  Object.values(PAGES).forEach(({ label }) => assert.ok(guide.includes(label), label));
});
