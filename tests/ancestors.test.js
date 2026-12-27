import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ANCESTORS, AncestorId, HouseId } from '../src/domain/cemetery/ancestors.js';
import { FOUNDING, ageIn, bornIn, describeLife, toFountainYear } from '../src/domain/cemetery/fountainYears.js';
import { CHRONOLOGY } from '../src/domain/lore/chronology.js';
import { EVIDENCE } from '../src/domain/lore/inquiries/evidence.js';
import { MEMORY_POINTS } from '../src/domain/lore/cemetery/memoryPoints.js';
import { NpcId } from '../src/domain/npcs.js';

const people = Object.entries(ANCESTORS);
const texts = [
  ...Object.values(MEMORY_POINTS).flatMap(({ pages }) => pages.map(({ text }) => text)),
  ...Object.values(EVIDENCE).map(({ text }) => text),
];

test('cada antepassado tem identificador estável, ofício, casa e vida coerente', () => {
  assert.deepEqual(Object.keys(ANCESTORS).sort(), Object.values(AncestorId).sort());
  const now = toFountainYear(0);
  people.forEach(([id, person]) => {
    assert.ok(person.name && person.craft, id);
    assert.ok(Object.values(HouseId).includes(person.houseId), id);
    const age = ageIn(person, person.lastYear);
    assert.ok(age >= 40 && age <= 95, `${id} ${age}`);
    assert.ok(person.lastYear < now, id);
    assert.ok(person.arrivedAged === null || bornIn(person) < FOUNDING, id);
  });
});

test('o ano da Fonte combina com a cronologia do vale', () => {
  const yearOf = (id) => toFountainYear(CHRONOLOGY.find((event) => event.id === id).yearsAgo);
  assert.equal(yearOf('two-paths'), FOUNDING);
  assert.equal(yearOf('three-friends'), 60);
});

test('filhos nascem depois dos pais, com pais em idade de ter filhos', () => {
  people.forEach(([id, person]) =>
    person.parentIds.forEach((parentId) => {
      const parent = ANCESTORS[parentId];
      const age = ageIn(parent, bornIn(person));
      assert.ok(age >= 18 && age <= 48, `${id} ${parentId} ${age}`);
      assert.ok(parent.lastYear >= bornIn(person), id);
      assert.equal(parent.houseId, person.houseId);
    }),
  );
});

test('quem tem descendentes na vila aponta para moradores que existem', () => {
  const kin = new Set(people.flatMap(([, { kinOf }]) => kinOf));
  assert.deepEqual([...kin].sort(), [NpcId.AMORA, NpcId.BENTO, NpcId.CORA].sort());
});

test('a inscrição sai do catálogo, então a data da pedra nunca discorda da genealogia', () => {
  assert.equal(describeLife(ANCESTORS[AncestorId.ROSALINA]), 'Chegou com 17 anos, no Ano 1. Viveu até o Ano 44.');
  assert.equal(describeLife(ANCESTORS[AncestorId.FIRMINO]), 'Do Ano 10 ao Ano 78 da Fonte.');
  people
    .filter(([, { isNameless }]) => !isNameless)
    .forEach(([id, person]) =>
      assert.ok(texts.some((text) => text.includes(person.name) && text.includes(describeLife(person))), id),
    );
});

test('o avô não tem pedra, nem data, nem despedida', () => {
  people.forEach(([id, { name, craft }]) => assert.doesNotMatch(`${id} ${name} ${craft}`, /avô|Vésper|orvalho/i));
  Object.values(MEMORY_POINTS).forEach(({ label, pages }) => {
    assert.doesNotMatch(label, /avô/i);
    pages.forEach(({ text }) => assert.doesNotMatch(text, /seu avô (morreu|partiu|descansa|se foi|está aqui)/i));
  });
});
