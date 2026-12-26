import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { test } from 'node:test';

const TRACKER_NAME = /^(page[-_]?views?|analytics|tracking|tracker|telemetry|ads?|adverts?|banners?|beacon|pixel|metrics|stats)\.(js|css)$/i;

test('nenhum arquivo do jogo tem nome que bloqueadores de anúncio barram', () => {
  const names = readdirSync(new URL('../src', import.meta.url), { recursive: true });
  const blocked = names.filter((path) => TRACKER_NAME.test(path.split(/[\\/]/).at(-1)));
  assert.deepEqual(blocked, []);
});
