import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { composeLine } from '../src/domain/protagonist/composeLine.js';
import { PronounKind, createPronouns } from '../src/domain/protagonist/pronouns.js';
import { narratorVoice } from '../src/domain/protagonist/voice.js';
import { createProtagonist } from '../src/domain/protagonist/protagonist.js';

const SOURCES = new URL('../src/', import.meta.url);
const FORMS = /\{([^|{}?]*)\|([^|{}]*)\|([^|{}]*)\}/g;
const MARKED = /\{(?!folhinha\?)[^{}$\n]*\|[^{}\n]*\}/g;
const SPOKEN_FOLDERS = ['domain/lore/', 'domain/dialogueLines.js'];
const COMPOSED_FILES = ['creation/pronounChoices.js'];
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
  const ari = createProtagonist({ name: 'Ari', pronouns: createPronouns(PronounKind.THEY) });
  spoken.forEach(({ name, code }) =>
    [...code.matchAll(FORMS)].forEach(([mark]) =>
      assert.doesNotMatch(
        composeLine(mark, narratorVoice(ari)),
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
      if (COMPOSED_FILES.includes(name)) return;
      const literals = code.match(/'[^'\n]*'/g) ?? [];
      literals.forEach((literal) => assert.doesNotMatch(literal, FORMS, name));
    });
});
