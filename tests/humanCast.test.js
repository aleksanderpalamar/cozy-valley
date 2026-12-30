import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const ROOT = new URL('../', import.meta.url);
const CREATURES =
  /(?<![\p{L}-])(raposa|raposinha|coelh[oa]|sapo|croac|texugo|ouriço|toupeira|lontra|focinho|patas?|patinhas|pelagem|orelhas|cauda|rabo)(?![\p{L}])/iu;
const KEPT = Object.freeze([
  'src/saves/saveMigrations.js',
  'src/domain/lore/scenes/breu.js',
  'src/people/wardrobe.js',
  'src/sea/speciesCatalog.js',
]);

const listSources = (folder) =>
  readdirSync(new URL(folder, ROOT), { recursive: true })
    .filter((name) => /\.(js|css)$/.test(name))
    .map((name) => `${folder}${name}`);

test('nenhum texto ou nome do jogo ainda trata gente como bicho', () => {
  const files = [
    ...listSources('src/'),
    'index.html',
    'docs/lore.md',
    'docs/seguranca.md',
    'public/manifest.webmanifest',
  ].filter((file) => !KEPT.includes(file));
  files.forEach((file) =>
    readFileSync(new URL(file, ROOT), 'utf8')
      .split('\n')
      .forEach((line, index) => assert.doesNotMatch(line, CREATURES, `${file}:${index + 1}`)),
  );
});
