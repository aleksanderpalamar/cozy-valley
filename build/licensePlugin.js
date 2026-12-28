import { readFile } from 'node:fs/promises';
import { createLicensePage } from './licensePage.js';
import { SourceState, readSource as readGitSource } from './sourceRevision.js';

const PAGE = 'licencas.html';
const ROOT = new URL('../', import.meta.url);

const COPIES = Object.freeze({
  'licencas/GPL-3.0.txt': 'LICENSE',
  'licencas/CC-BY-SA-4.0.txt': 'LICENSES/CC-BY-SA-4.0.txt',
  'licencas/licencas.css': 'build/licencas.css',
});

const DOCUMENTS = Object.freeze([
  { title: 'O que cada licença cobre', path: 'LICENSING.md' },
  { title: 'Avisos de terceiros', path: 'THIRD_PARTY_NOTICES.md' },
]);

const read = (path) => readFile(new URL(path, ROOT), 'utf8');

const readDocuments = () =>
  Promise.all(DOCUMENTS.map(async ({ title, path }) => ({ title, text: await read(path) })));

export const createBanner = ({ version, license }) =>
  `/*! Cozy Valley ${version} | código ${license} | fonte e licenças: ${PAGE} */`;

export const createLicensePlugin = ({ packageInfo, readSource = readGitSource }) => {
  const { version, repository } = packageInfo;

  return {
    name: 'cozy-valley-licenses',
    apply: 'build',
    outputOptions: (options) => ({ ...options, postBanner: createBanner(packageInfo) }),
    transformIndexHtml: () => [
      { tag: 'link', attrs: { rel: 'license', href: `./${PAGE}` }, injectTo: 'head' },
    ],
    async generateBundle() {
      const source = readSource();
      if (source.state !== SourceState.EXACT) {
        this.warn('Este build não corresponde a um commit. Não o publique: gere-o de uma tag.');
      }
      for (const [fileName, path] of Object.entries(COPIES)) {
        this.emitFile({ type: 'asset', fileName, source: await read(path) });
      }
      const documents = await readDocuments();
      this.emitFile({
        type: 'asset',
        fileName: PAGE,
        source: createLicensePage({ version, repository: repository.url, source, documents }),
      });
    },
  };
};
