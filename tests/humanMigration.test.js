import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isLook } from '../src/domain/protagonist/lookCatalog.js';
import { createSaveCodec } from '../src/saves/saveCodec.js';
import { captureSaveData } from '../src/saves/saveData.js';
import { SAVE_VERSION } from '../src/saves/saveMigrations.js';
import { createAdvancedState } from './support/saveFixtures.js';

const FOX_LOOK = Object.freeze({ fur: 'night', outfit: 'plum', scarf: 'sea', headwear: 'none' });
const HUMAN_LOOK = Object.freeze({
  skin: 'tan',
  hairStyle: 'braids',
  hairColor: 'black',
  facialHair: 'none',
  facialHairColor: 'black',
  outfit: 'plum',
  headwear: 'none',
  neckwear: 'scarf',
  accessoryColor: 'sea',
});
const FOX_FURS = Object.freeze(['orange', 'red', 'honey', 'cocoa', 'rose', 'snow', 'silver', 'night']);

const openFrom = (version, data) => {
  const codec = createSaveCodec({ version, migrations: {}, findIssues: () => [] });
  return createSaveCodec().open(structuredClone(codec.seal({ data, revision: 8, savedAt: 30 })));
};

const withLook = (look) => ({
  ...captureSaveData(createAdvancedState()),
  protagonist: { name: 'Raposa do Vale', look },
});

test('um save da versão 11 vira gente sem perder nome, roupa nem progresso', () => {
  const data = withLook(FOX_LOOK);
  const { ok, save } = openFrom(11, data);
  assert.equal(ok, true);
  assert.deepEqual([save.version, save.revision, save.savedAt], [SAVE_VERSION, 8, 30]);
  assert.deepEqual(save.data, {
    ...structuredClone(data),
    protagonist: {
      name: 'Raposa do Vale',
      physique: 'feminine',
      look: HUMAN_LOOK,
    },
  });
});

test('cada pelagem antiga ganha pele e cabelo do catálogo, sem repetir ninguém', () => {
  const looks = FOX_FURS.map((fur) => {
    const { ok, save } = openFrom(11, withLook({ ...FOX_LOOK, fur }));
    assert.equal(ok, true, fur);
    return save.data.protagonist.look;
  });
  assert.ok(looks.every(isLook));
  assert.equal(new Set(looks.map((look) => JSON.stringify(look))).size, FOX_FURS.length);
});

test('uma aparência antiga adulterada é recusada, não corrigida em silêncio', () => {
  [
    withLook({ ...FOX_LOOK, fur: 'neon' }),
    withLook({ ...FOX_LOOK, fur: 'constructor' }),
    withLook({ ...FOX_LOOK, speed: 9 }),
    withLook(null),
    { ...withLook(FOX_LOOK), protagonist: null },
  ].forEach((data) => assert.equal(openFrom(11, data).ok, false));
});
