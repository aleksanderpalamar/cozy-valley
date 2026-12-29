import { defineConfig } from 'vite';
import { contentSecurityPlugin } from './build/contentSecurityPlugin.js';
import { createBanner, createLicensePlugin } from './build/licensePlugin.js';
import { offlinePlugin } from './build/offlinePlugin.js';
import { createReleasePlugin } from './build/releasePlugin.js';
import { createSearchPlugin } from './build/search/searchPlugin.js';
import packageInfo from './package.json' with { type: 'json' };

export default defineConfig({
  plugins: [
    createReleasePlugin({ packageInfo }),
    contentSecurityPlugin(),
    createLicensePlugin({ packageInfo }),
    createSearchPlugin({ packageInfo }),
    offlinePlugin({ packageVersion: packageInfo.version, banner: createBanner(packageInfo) }),
  ],
});
