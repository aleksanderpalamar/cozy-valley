import { defineConfig } from 'vite';
import { contentSecurityPlugin } from './build/contentSecurityPlugin.js';
import { offlinePlugin } from './build/offlinePlugin.js';
import packageInfo from './package.json' with { type: 'json' };

export default defineConfig({
  plugins: [contentSecurityPlugin(), offlinePlugin({ packageVersion: packageInfo.version })],
});
