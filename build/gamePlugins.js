import { contentSecurityPlugin } from './contentSecurityPlugin.js';
import { createBanner, createLicensePlugin } from './licensePlugin.js';
import { offlinePlugin } from './offlinePlugin.js';
import { createReleasePlugin } from './releasePlugin.js';
import { createSearchPlugin } from './search/searchPlugin.js';

export const createGamePlugins = ({ packageInfo, readRelease }) => [
  createReleasePlugin({ packageInfo }),
  contentSecurityPlugin(),
  createLicensePlugin({ packageInfo }),
  createSearchPlugin({ packageInfo }),
  offlinePlugin({
    packageVersion: packageInfo.version,
    banner: createBanner(packageInfo),
    readRelease,
  }),
];
