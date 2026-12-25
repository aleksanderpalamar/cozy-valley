import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { Gender } from '../src/domain/protagonist/gender.js';
import { personalize } from '../src/domain/protagonist/personalize.js';
import { createProtagonist } from '../src/domain/protagonist/protagonist.js';

const SOURCES = new URL('../src/', import.meta.url);
const FORMS = /\{([^|{}?]*)\|([^|{}]*)\|([^|{}]*)\}/g;
const MARKED = /\{(?!nome\}|folhinha\?)[^{}$\n]*\|[^{}\n]*\}/g;
const SPOKEN_FOLDERS = ['domain/lore/', 'domain/dialogueLines.js'];
const LOOSE_VOCATIVES = /, (querida|querido|menina|menino|moça|moço)[,.!?]/i;

const files = readdirSync(SOURCES, { recursive: true })
  .filter((name) => name.endsWith('.js'))
  .map((name) => ({ name, code: readFileSync(new URL(name, SOURCES), 'utf8') }));
const spoken = files.filter(({ name }) => SPOKEN_FOLDERS.some((folder) => name.startsWith(folder)));

test('toda fala com gênero traz as três formas preenchidas', () => {
  const marks = spoken.flatMap(({ name, code }) =>
    [...code.matchAll(MARKED)].map(([mark]) => ({ name, mark })),
  );
  assert.ok(marks.length >= 25);
  marks.forEach(({ name, mark }) => {
    const [forms] = [...mark.matchAll(FORMS)];
    assert.ok(forms?.slice(1).every(Boolean), `${name} ${mark}`);
    assert.equal(new Set(forms.slice(1)).size, 3, `${name} ${mark}`);
  });
});

test('ninguém chama a personagem no feminino ou masculino fora das marcas', () => {
  spoken.forEach(({ name, code }) =>
    code
      .replaceAll(FORMS, '')
      .split('\n')
      .forEach((line, index) => assert.doesNotMatch(line, LOOSE_VOCATIVES, `${name}:${index + 1}`)),
  );
});

test('a forma neutra não usa vocativo feminino nem masculino', () => {
  const ari = createProtagonist({ name: 'Ari', gender: Gender.NON_BINARY });
  spoken.forEach(({ name, code }) =>
    [...code.matchAll(FORMS)].forEach(([mark]) =>
      assert.doesNotMatch(
        personalize(mark, ari),
        /\b(querid[ao]|menin[ao]|moç[ao]|net[ao]|bem-vind[ao]|amig[ao]|séri[ao])\b/i,
        name,
      ),
    ),
  );
});

test('as marcas de gênero só existem em textos que passam pela personalização', () => {
  files
    .filter((file) => !spoken.includes(file))
    .forEach(({ name, code }) => {
      if (name === 'domain/protagonist/personalize.js') return;
      const literals = code.match(/'[^'\n]*'/g) ?? [];
      literals.forEach((literal) => assert.doesNotMatch(literal, FORMS, name));
    });
});
