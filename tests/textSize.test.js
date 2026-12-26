import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TextSize, createTextSizePreference, nextTextSize } from '../src/hud/textSize.js';

test('o tamanho da letra passa pelas três opções e volta à primeira', () => {
  assert.equal(nextTextSize(TextSize.SMALL), TextSize.MEDIUM);
  assert.equal(nextTextSize(TextSize.MEDIUM), TextSize.LARGE);
  assert.equal(nextTextSize(TextSize.LARGE), TextSize.SMALL);
});

test('a preferência é lembrada e resiste a valores estranhos e à falta de armazenamento', () => {
  const values = new Map();
  const storage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  const preference = createTextSizePreference(() => storage);
  assert.equal(preference.read(), TextSize.MEDIUM);
  preference.write(TextSize.LARGE);
  assert.equal(preference.read(), TextSize.LARGE);
  values.set('cozy-valley/reading-size', 'gigante');
  assert.equal(preference.read(), TextSize.MEDIUM);
  const blocked = createTextSizePreference(() => {
    throw new Error('sem acesso');
  });
  assert.equal(blocked.read(), TextSize.MEDIUM);
});
