import { defineConfig } from 'vite';
import { offlinePlugin } from './build/offlinePlugin.js';
import packageInfo from './package.json' with { type: 'json' };

export default defineConfig({
  plugins: [offlinePlugin({ packageVersion: packageInfo.version })],
});
