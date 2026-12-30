import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from 'vite';
import { createGamePlugins } from '../../build/gamePlugins.js';
import packageInfo from '../../package.json' with { type: 'json' };

export const OLD = '90.1.0';
export const NEW = '90.2.0';

const buildVersion = async (root, version) => {
  const outDir = join(root, version);
  await build({
    configFile: false,
    logLevel: 'error',
    plugins: createGamePlugins({
      packageInfo: { ...packageInfo, version },
      readRelease: async () => ({
        version,
        summary: `Resumo da ${version}.`,
        highlights: [`Novidade da ${version}.`],
      }),
    }),
    build: { outDir, emptyOutDir: true, chunkSizeWarningLimit: 10_000 },
  });
  await writeFile(join(outDir, 'VERSION'), `${version}\n`);
};

export const buildVersions = async () => {
  const root = await mkdtemp(join(tmpdir(), 'cozy-versoes-'));
  for (const version of [OLD, NEW]) await buildVersion(root, version);
  return { root, remove: () => rm(root, { recursive: true }) };
};
