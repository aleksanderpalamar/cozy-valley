import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createBackup } from '../src/saves/backup.js';
import { createSaveCodec } from '../src/saves/saveCodec.js';
import { captureSaveData } from '../src/saves/saveData.js';
import { createImportFlow } from '../src/saves/importFlow.js';
import { SaveChoice } from '../src/saves/saveMessages.js';
import { SaveOutcome } from '../src/saves/saveVault.js';
import { createAdvancedState } from './support/saveFixtures.js';

const createScenario = ({ picked, choices = [], outcome = SaveOutcome.SAVED } = {}) => {
  const downloads = [];
  const replaced = [];
  const asked = [];
  const files = {
    download: (name, text) => downloads.push({ name, text }),
    pick: async () => picked,
  };
  const backup = createBackup({ codec: createSaveCodec(), files });
  const importBackup = createImportFlow({
    backup,
    dialog: { ask: async (content) => (asked.push(content), choices.shift() ?? null) },
    vault: { replace: async (data) => (replaced.push(data), outcome) },
  });
  return { backup, downloads, replaced, asked, importBackup };
};

const exportText = () => {
  const { backup, downloads } = createScenario();
  backup.exportGame(createAdvancedState());
  return downloads[0].text;
};

test('o backup exportado pode ser importado com a mesma partida', async () => {
  const { importBackup, replaced } = createScenario({
    picked: exportText(),
    choices: [SaveChoice.REPLACE],
  });
  assert.equal(await importBackup(), true);
  assert.deepEqual(replaced, [captureSaveData(createAdvancedState())]);
});

test('o nome do arquivo traz a data e a extensão json', () => {
  const { backup, downloads } = createScenario();
  backup.exportGame(createAdvancedState());
  assert.match(downloads[0].name, /^cozy-valley-\d{4}-\d{2}-\d{2}-\d{6}\.json$/);
});

test('sem confirmação, o progresso não é tocado', async () => {
  const { importBackup, replaced } = createScenario({ picked: exportText() });
  assert.equal(await importBackup(), false);
  assert.equal(replaced.length, 0);
});

test('desistir de escolher o arquivo não pergunta nada', async () => {
  const { importBackup, asked } = createScenario({ picked: null });
  assert.equal(await importBackup(), false);
  assert.equal(asked.length, 0);
});

test('arquivos inválidos são recusados antes de qualquer troca', async () => {
  const tampered = exportText().replace('"balance": 145', '"balance": 999');
  assert.notEqual(tampered, exportText());
  for (const picked of ['', 'não é json', '{}', 'null', tampered]) {
    const { importBackup, replaced, asked } = createScenario({
      picked,
      choices: [SaveChoice.REPLACE, SaveChoice.REPLACE],
    });
    assert.equal(await importBackup(), false);
    assert.equal(replaced.length, 0);
    assert.equal(asked.length, 1);
  }
});

test('se a troca falhar, avisa e informa que não substituiu', async () => {
  const { importBackup, asked } = createScenario({
    picked: exportText(),
    choices: [SaveChoice.REPLACE],
    outcome: SaveOutcome.FAILED,
  });
  assert.equal(await importBackup(), false);
  assert.equal(asked.length, 2);
});
