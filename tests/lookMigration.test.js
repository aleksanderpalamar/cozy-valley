import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isLook } from '../src/domain/protagonist/lookCatalog.js';
import { createSaveCodec } from '../src/saves/saveCodec.js';
import { captureSaveData } from '../src/saves/saveData.js';
import { SAVE_VERSION } from '../src/saves/saveMigrations.js';
import { createAdvancedState } from './support/saveFixtures.js';

const OLD_LOOK = Object.freeze({
  skin: 'brown',
  hairStyle: 'braids',
  hairColor: 'black',
  outfit: 'plum',
  scarf: 'sea',
  headwear: 'leaf',
});

const withProtagonist = (changes) => ({
  ...captureSaveData(createAdvancedState()),
  confidences: { amora: ['pronouns', 'gender'] },
  protagonist: {
    name: 'Lua',
    physique: 'type-b',
    gender: 'woman',
    pronouns: { kind: 'she' },
    look: OLD_LOOK,
    ...changes,
  },
});

const open = (data) => {
  const codec = createSaveCodec({ version: 27, migrations: {}, findIssues: () => [] });
  return createSaveCodec().open(structuredClone(codec.seal({ data, revision: 3, savedAt: 9 })));
};

test('um save da versão 27 perde só identidade, pronomes e folhinha', () => {
  const data = withProtagonist({});
  const { ok, save } = open(data);
  assert.equal(ok, true);
  assert.equal(save.version, SAVE_VERSION);
  const { confidences, ...kept } = structuredClone(data);
  assert.deepEqual(save.data, {
    ...kept,
    protagonist: {
      name: 'Lua',
      physique: 'masculine',
      look: {
        skin: 'brown',
        hairStyle: 'braids',
        hairColor: 'black',
        facialHair: 'none',
        facialHairColor: 'black',
        outfit: 'plum',
        headwear: 'none',
        neckwear: 'scarf',
        accessoryColor: 'sea',
      },
    },
  });
  assert.equal(isLook(save.data.protagonist.look), true);
});

test('uma personagem antiga adulterada é recusada, não corrigida em silêncio', () => {
  [
    { physique: 'type-c' },
    { physique: 'constructor' },
    { look: null },
    { look: { ...OLD_LOOK, headwear: 'crown' } },
    { look: { ...OLD_LOOK, scarf: 'neon' } },
    { look: { ...OLD_LOOK, speed: 9 } },
    { name: '<b>' },
  ].forEach((changes) =>
    assert.equal(open(withProtagonist(changes)).ok, false, JSON.stringify(changes)),
  );
  assert.equal(open({ ...withProtagonist({}), protagonist: null }).ok, false);
});
