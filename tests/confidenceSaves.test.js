import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Topic, confide, meet, villagerVoice } from '../src/domain/acquaintance.js';
import { NpcId } from '../src/domain/npcs.js';
import { Agreement, PronounKind } from '../src/domain/protagonist/pronouns.js';
import { createProtagonist } from '../src/domain/protagonist/protagonist.js';
import { createSaveCodec } from '../src/saves/saveCodec.js';
import { captureSaveData, restoreGameState } from '../src/saves/saveData.js';
import { SAVE_VERSION } from '../src/saves/saveMigrations.js';
import { findSaveIssues } from '../src/saves/saveSchema.js';
import { createAdvancedState } from './support/saveFixtures.js';

const { AMORA, CORA } = NpcId;
const ILE = { kind: PronounKind.CUSTOM, subject: 'ile', possessive: 'dile', agreement: Agreement.NEUTRAL };

const sociable = () => {
  const protagonist = createProtagonist({ name: 'Lua', gender: 'woman', pronouns: ILE });
  const met = meet({ ...createAdvancedState(), protagonist }, CORA, [Topic.PRONOUNS]);
  return confide(met, AMORA, Topic.GENDER);
};

const openFrom = (version, data) => {
  const codec = createSaveCodec({ version, migrations: {}, findIssues: () => [] });
  return createSaveCodec().open(structuredClone(codec.seal({ data, revision: 4, savedAt: 9 })));
};

test('o que cada morador sabe volta igual ao continuar', () => {
  const state = sociable();
  const { ok, save } = openFrom(SAVE_VERSION, captureSaveData(state));
  assert.equal(ok, true);
  const restored = restoreGameState(save.data);
  assert.deepEqual(restored.confidences, state.confidences);
  [AMORA, CORA].forEach((npcId) =>
    assert.deepEqual(villagerVoice(restored, npcId), villagerVoice(state, npcId)),
  );
});

test('um save da versão 12 mantém tudo e não conta nada a ninguém', () => {
  const { confidences, ...data } = captureSaveData(sociable());
  const { pronouns, ...protagonist } = data.protagonist;
  const { ok, save } = openFrom(12, { ...data, protagonist });
  assert.equal(ok, true);
  assert.deepEqual(save.data, structuredClone({
    ...data,
    protagonist: { ...protagonist, pronouns: { kind: PronounKind.UNDISCLOSED } },
    confidences: {},
  }));
});

test('memórias impossíveis ou adulteradas são recusadas', () => {
  const data = captureSaveData(sociable());
  const issuesWith = (changes) => findSaveIssues({ ...data, ...changes });
  assert.deepEqual(findSaveIssues(data), []);
  [null, [], { ninguem: [] }, { [CORA]: ['constructor'] }, { [CORA]: 'gender' }, { [CORA]: [Topic.GENDER, Topic.GENDER] }].forEach(
    (confidences) => assert.deepEqual(issuesWith({ confidences }), ['confidences']),
  );
  assert.deepEqual(issuesWith({ confidences: { [NpcId.BREU]: [Topic.GENDER] } }), ['privacy']);
  assert.deepEqual(
    issuesWith({ protagonist: { ...data.protagonist, gender: 'undisclosed' } }),
    ['privacy'],
  );
  assert.deepEqual(
    issuesWith({ protagonist: { ...data.protagonist, pronouns: { ...ILE, subject: '<script>' } } }),
    ['protagonist'],
  );
});
