import { defineConfig } from 'vite';
import { contentSecurityPlugin } from './build/contentSecurityPlugin.js';
import { createBanner, createLicensePlugin } from './build/licensePlugin.js';
import { offlinePlugin } from './build/offlinePlugin.js';
import packageInfo from './package.json' with { type: 'json' };

export default defineConfig({
  plugins: [
    contentSecurityPlugin(),
    createLicensePlugin({ packageInfo }),
    offlinePlugin({ packageVersion: packageInfo.version, banner: createBanner(packageInfo) }),
  ],
});
