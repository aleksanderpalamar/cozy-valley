import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseReleaseNotes, readReleaseNotes } from '../build/releaseNotes.js';
import packageInfo from '../package.json' with { type: 'json' };

const NOTES = `# Cozy Valley v1.2.0

O **mar** abriu,
com um [barco](https://jogo.test).

Outro parágrafo.

## Novidades

- **Barco (#12, #13):** dá para sair
  do píer.
- **Peixes:** três novos.

## Correções

- **Cerca (#14):** não some mais.
`;

test('o painel recebe o resumo e as novidades em texto simples', () => {
  assert.deepEqual(parseReleaseNotes(NOTES, '1.2.0'), {
    version: '1.2.0',
    summary: 'O mar abriu, com um barco.',
    highlights: ['Barco: dá para sair do píer.', 'Peixes: três novos.'],
  });
});

test('notas de outra versão são recusadas, e a lista não passa de seis itens', () => {
  assert.throws(() => parseReleaseNotes(NOTES, '1.3.0'), /1\.3\.0/);
  const many = `# Cozy Valley v2.0.0\n\nResumo.\n\n## Novidades\n\n${'- Item.\n'.repeat(9)}`;
  assert.equal(parseReleaseNotes(many, '2.0.0').highlights.length, 6);
  assert.deepEqual(parseReleaseNotes('# Cozy Valley v2.0.0\n', '2.0.0').highlights, []);
});

test('sem o arquivo, o build segue com notas vazias', async () => {
  assert.deepEqual(await readReleaseNotes('0.0.1'), { version: '0.0.1', summary: '', highlights: [] });
});

test('a versão atual tem notas', async () => {
  const { summary, highlights } = await readReleaseNotes(packageInfo.version);
  assert.notEqual(summary, '');
  assert.notEqual(highlights.length, 0);
});
