import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createLicensePage } from '../build/licensePage.js';
import { createBanner, createLicensePlugin } from '../build/licensePlugin.js';
import { SourceState, readSource } from '../build/sourceRevision.js';

const REPOSITORY = 'https://exemplo.test/jogo';
const COMMIT = 'a'.repeat(40);

const createGit = (changes) => (command) => (command === 'rev-parse' ? `${COMMIT}\n` : changes);

const createPlugin = (source) =>
  createLicensePlugin({
    packageInfo: { version: '1.2.3', license: 'GPL-3.0-only', repository: { url: REPOSITORY } },
    readSource: () => source,
  });

const bundle = async (source) => {
  const files = new Map();
  const warnings = [];
  await createPlugin(source).generateBundle.call({
    emitFile: ({ fileName, source: content }) => files.set(fileName, String(content)),
    warn: (message) => warnings.push(message),
  });
  return { files, warnings };
};

test('o build aponta para o commit de onde saiu, não para a branch', () => {
  const source = readSource(createGit(''));
  assert.deepEqual(source, { state: SourceState.EXACT, commit: COMMIT });
  const page = createLicensePage({ version: '1.2.3', repository: REPOSITORY, source, documents: [] });
  assert.ok(page.includes(`href="${REPOSITORY}/tree/${COMMIT}"`));
  assert.doesNotMatch(page, /tree\/main/);
});

test('mudanças sem commit e a falta do Git não viram uma promessa falsa', () => {
  assert.equal(readSource(createGit(' M src/main.js\n')).state, SourceState.CHANGED);
  const missing = readSource(() => {
    throw new Error('sem git');
  });
  assert.deepEqual(missing, { state: SourceState.UNKNOWN, commit: null });
  const page = createLicensePage({
    version: '1.2.3',
    repository: REPOSITORY,
    source: missing,
    documents: [],
  });
  assert.doesNotMatch(page, /\/tree\//);
});

test('a página mostra os documentos como texto, nunca como HTML', () => {
  const page = createLicensePage({
    version: '1.2.3',
    repository: REPOSITORY,
    source: { state: SourceState.EXACT, commit: COMMIT },
    documents: [{ title: 'Avisos', text: '<script>& "a"' }],
  });
  assert.ok(page.includes('&lt;script&gt;&amp;'));
  assert.doesNotMatch(page, /<script|style=/);
});

test('o build leva as duas licenças na íntegra, o escopo e os avisos de terceiros', async () => {
  const { files, warnings } = await bundle({ state: SourceState.EXACT, commit: COMMIT });
  assert.deepEqual(
    [...files.keys()],
    ['licencas/GPL-3.0.txt', 'licencas/CC-BY-SA-4.0.txt', 'licencas/licencas.css', 'licencas.html'],
  );
  assert.match(files.get('licencas/GPL-3.0.txt'), /GNU GENERAL PUBLIC LICENSE/);
  assert.match(files.get('licencas/CC-BY-SA-4.0.txt'), /Attribution-ShareAlike 4\.0/);
  assert.match(files.get('licencas.html'), /Copyright \(c\) 2024 Richard Davey/);
  assert.deepEqual(warnings, []);
});

test('quem gera um build sem fonte exata é avisado', async () => {
  const { warnings } = await bundle({ state: SourceState.CHANGED, commit: COMMIT });
  assert.equal(warnings.length, 1);
});

test('o jogo e o JavaScript entregue indicam onde estão as licenças', () => {
  const plugin = createPlugin({ state: SourceState.EXACT, commit: COMMIT });
  assert.deepEqual(plugin.transformIndexHtml(), [
    { tag: 'link', attrs: { rel: 'license', href: './licencas.html' }, injectTo: 'head' },
  ]);
  const { postBanner, format } = plugin.outputOptions({ format: 'es' });
  assert.equal(format, 'es');
  assert.equal(postBanner, createBanner({ version: '1.2.3', license: 'GPL-3.0-only' }));
  assert.match(postBanner, /^\/\*! Cozy Valley 1\.2\.3 .*GPL-3\.0-only.*licencas\.html \*\/$/);
});
