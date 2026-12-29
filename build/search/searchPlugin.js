import { readFile } from 'node:fs/promises';
import { PIX_ACCOUNT } from '../../src/support/pixAccount.js';
import { createPixCode } from '../../src/support/pixCode.js';
import { createQrCode } from '../../src/support/qr/qrCode.js';
import { createAboutPage } from './aboutPage.js';
import { createCrawlerFiles } from './crawlerFiles.js';
import { createPixSvg } from './pixImage.js';
import { createGameData, createPageTags } from './pageTags.js';
import { ABOUT_PAGE, GAME_PAGE } from './siteIdentity.js';

const STYLE_SOURCE = new URL('./sobre.css', import.meta.url);

export const createSearchPlugin = ({ packageInfo }) => {
  const { homepage } = packageInfo;

  return {
    name: 'cozy-valley-search',
    apply: 'build',
    transformIndexHtml: () =>
      [...createPageTags(homepage, GAME_PAGE), createGameData(packageInfo, GAME_PAGE)].map(
        (tag) => ({ ...tag, injectTo: 'head' }),
      ),
    async generateBundle() {
      const pixCode = createPixCode(PIX_ACCOUNT);
      const files = {
        ...createCrawlerFiles(homepage, [GAME_PAGE, ABOUT_PAGE]),
        [ABOUT_PAGE.path]: createAboutPage(homepage, { code: pixCode, receiver: PIX_ACCOUNT.receiver }),
        'divulgacao/pix.svg': createPixSvg(createQrCode(pixCode)),
        'divulgacao/sobre.css': await readFile(STYLE_SOURCE, 'utf8'),
      };
      for (const [fileName, source] of Object.entries(files)) {
        this.emitFile({ type: 'asset', fileName, source });
      }
    },
  };
};
