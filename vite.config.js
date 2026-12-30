import { defineConfig } from 'vite';
import { createGamePlugins } from './build/gamePlugins.js';
import packageInfo from './package.json' with { type: 'json' };

export default defineConfig({ plugins: createGamePlugins({ packageInfo }) });
