import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSaveMenu } from '../src/saves/saveMenu.js';
import { SaveChoice } from '../src/saves/saveMessages.js';
import { SaveStatus } from '../src/saves/autosave.js';

const createScenario = (choices, { isImported = false, isActive = true } = {}) => {
  const log = [];
  const record = (name) => async () => void log.push(name);
  const menu = createSaveMenu({
    store: { state: 'estado' },
    dialog: { ask: async () => choices.shift() ?? null },
    autosave: {
      isActive,
      status: SaveStatus.SAVED,
      savedAt: 0,
      save: record('gravar'),
      stop: record('parar'),
      start: () => log.push('ligar'),
    },
    backup: { exportGame: (state) => log.push(`exportar ${state}`) },
    importBackup: async () => (log.push('importar'), isImported),
    reload: () => log.push('recarregar'),
  });
  return { log, menu };
};

test('grava e exporta sem fechar o menu', async () => {
  const { log, menu } = createScenario([SaveChoice.SAVE, SaveChoice.EXPORT]);
  await menu.open();
  assert.deepEqual(log, ['gravar', 'exportar estado']);
});

test('importar pausa o salvamento e recarrega a partida trocada', async () => {
  const { log, menu } = createScenario([SaveChoice.IMPORT], { isImported: true });
  await menu.open();
  assert.deepEqual(log, ['parar', 'importar', 'recarregar']);
});

test('importação cancelada religa o salvamento', async () => {
  const { log, menu } = createScenario([SaveChoice.IMPORT]);
  await menu.open();
  assert.deepEqual(log, ['parar', 'importar', 'ligar']);
});

test('importação cancelada não liga o salvamento que estava desligado', async () => {
  const { log, menu } = createScenario([SaveChoice.IMPORT], { isActive: false });
  await menu.open();
  assert.deepEqual(log, ['parar', 'importar']);
});

test('abrir duas vezes não empilha menus', async () => {
  const { log, menu } = createScenario([SaveChoice.SAVE]);
  await Promise.all([menu.open(), menu.open()]);
  assert.deepEqual(log, ['gravar']);
});
