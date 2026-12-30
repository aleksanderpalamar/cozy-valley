import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { WORKER_FILE, describeBuild } from './describeBuild.js';
import { readReleaseNotes } from './releaseNotes.js';

const WORKER_ENTRY = fileURLToPath(new URL('../src/offline/serviceWorker.js', import.meta.url));

const buildWorker = (outDir, description, banner) =>
  build({
    configFile: false,
    publicDir: false,
    logLevel: 'warn',
    define: { __OFFLINE_BUILD__: JSON.stringify(description) },
    build: {
      outDir,
      emptyOutDir: false,
      rolldownOptions: { output: { postBanner: banner } },
      lib: {
        entry: WORKER_ENTRY,
        formats: ['iife'],
        name: 'cozyValleyWorker',
        fileName: () => WORKER_FILE,
      },
    },
  });

export const offlinePlugin = ({ packageVersion, banner, readRelease = readReleaseNotes }) => {
  let outDir = null;
  let hasFailed = false;

  return {
    name: 'cozy-valley-offline',
    apply: 'build',
    configResolved({ root, build: { outDir: directory } }) {
      outDir = resolve(root, directory);
    },
    buildEnd(error) {
      hasFailed = Boolean(error);
    },
    async closeBundle() {
      if (hasFailed) return;
      const release = await readRelease(packageVersion);
      await buildWorker(outDir, { ...(await describeBuild(outDir, packageVersion)), release }, banner);
    },
  };
};
