import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const SOURCES = new URL('../src/', import.meta.url);
const SPOKEN_FOLDERS = ['domain/lore/', 'domain/dialogueLines.js'];
const LOOSE_VOCATIVES =
  /, (querida|querido|menina|menino|moça|moço|neta|neto)[,.!?]|bem-vind[ao]\b|\b(elu|delu)\b/i;
const OLD_MARKS = /\{(ela|Ela|dela|folhinha|[^{}$'`\n]*\|)[^{}\n]*\}/;

const files = readdirSync(SOURCES, { recursive: true })
  .filter((name) => name.endsWith('.js'))
  .map((name) => ({ name, code: readFileSync(new URL(name, SOURCES), 'utf8') }));

test('as falas só personalizam o nome', () => {
  files.forEach(({ name, code }) =>
    (code.match(/'[^'\n]*'/g) ?? []).forEach((text) => assert.doesNotMatch(text, OLD_MARKS, name)),
  );
});

test('ninguém trata a personagem no feminino nem no masculino', () => {
  files
    .filter(({ name }) => SPOKEN_FOLDERS.some((folder) => name.startsWith(folder)))
    .forEach(({ name, code }) =>
      code
        .split('\n')
        .forEach((line, index) => assert.doesNotMatch(line, LOOSE_VOCATIVES, `${name}:${index + 1}`)),
    );
});
