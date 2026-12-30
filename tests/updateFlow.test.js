import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SearchOutcome, UpdateOutcome } from '../src/offline/offlineStates.js';
import { PushStatus } from '../src/push/pushClient.js';
import { PushChoice } from '../src/push/pushMessages.js';
import { createUpdateFlow } from '../src/update/updateFlow.js';
import { UpdateChoice } from '../src/update/updateMessages.js';
import { createUpdateSettings } from '../src/update/updateSettings.js';
import { createRestWatch } from '../src/update/waitForRest.js';

const RELEASE = { version: '1.3.0', summary: 'Tem mar.', highlights: ['Barco: novo.'] };

const createScenario = ({ choices = [], searches = [], outcomes = [], saves = [], hasUpdate = true } = {}) => {
  const asked = [];
  const steps = [];
  const dialog = {
    async ask(content) {
      asked.push(content);
      return choices.shift() ?? null;
    },
    show(content) {
      steps.push(`mostra: ${content.title}`);
      return () => steps.push('fecha');
    },
  };
  const client = {
    hasUpdate,
    describeNewest: async () => RELEASE,
    search: async () => searches.shift(),
    async applyUpdate() {
      steps.push('aplica');
      return outcomes.shift() ?? UpdateOutcome.APPLIED;
    },
  };
  const secureGame = async () => {
    steps.push('salva');
    return saves.shift() ?? { isSafe: true, reason: '' };
  };
  const flow = createUpdateFlow({ dialog, client, secureGame, installed: 'v1.2.0' });
  return { flow, dialog, client, asked, steps };
};

test('o painel mostra as duas versões, as novidades e as duas escolhas', async () => {
  const { flow, asked, steps } = createScenario({ choices: [UpdateChoice.LATER] });
  await flow.open();
  const [{ text, options }] = asked;
  ['v1.2.0', 'v1.3.0', 'Tem mar.', 'Barco: novo.'].forEach((part) => assert.ok(text.includes(part)));
  assert.deepEqual(options.map(({ label }) => label), ['Atualizar agora', 'Mais tarde']);
  assert.deepEqual(steps, []);
});

test('atualizar salva primeiro e mantém o aviso até recarregar', async () => {
  const { flow, steps } = createScenario({ choices: [UpdateChoice.APPLY] });
  await flow.open();
  assert.deepEqual(steps, ['mostra: Atualizando', 'salva', 'aplica']);
});

test('sem gravação confirmada nada é aplicado, e dá para tentar de novo', async () => {
  const { flow, asked, steps } = createScenario({
    choices: [UpdateChoice.APPLY, UpdateChoice.RETRY],
    saves: [{ isSafe: false, reason: 'Sem espaço.' }],
  });
  await flow.open();
  assert.match(asked[1].text, /Sem espaço\./);
  assert.deepEqual(steps, ['mostra: Atualizando', 'salva', 'fecha', 'mostra: Atualizando', 'salva', 'aplica']);
});

test('com outra aba aberta, explica e volta ao jogo', async () => {
  const { flow, asked, steps } = createScenario({
    choices: [UpdateChoice.APPLY, UpdateChoice.CLOSE],
    outcomes: [UpdateOutcome.BLOCKED],
  });
  await flow.open();
  assert.match(asked[1].text, /outra aba/);
  assert.equal(steps.at(-1), 'fecha');
});

test('procurar sem internet permite tentar de novo até achar a versão', async () => {
  const { flow, asked } = createScenario({
    hasUpdate: false,
    searches: [SearchOutcome.OFFLINE, SearchOutcome.READY],
    choices: [UpdateChoice.RETRY, UpdateChoice.LATER],
  });
  await flow.open();
  assert.match(asked[0].text, /internet/);
  assert.match(asked[1].text, /v1\.3\.0/);
});

test('quem já está na versão mais recente vê as novidades dela', async () => {
  const { flow, asked } = createScenario({ hasUpdate: false, searches: [SearchOutcome.CURRENT] });
  await flow.open();
  assert.match(asked[0].text, /mais recente\.\n\nTem mar\.\n\n• Barco/);
});

test('dois pedidos ao mesmo tempo abrem um painel só', async () => {
  const { flow, asked } = createScenario();
  await Promise.all([flow.open(), flow.open()]);
  assert.equal(asked.length, 1);
});

test('Configurações liga e desliga os avisos e mostra o resultado', async () => {
  const { flow, dialog, client, asked } = createScenario({
    hasUpdate: false,
    choices: [PushChoice.ENABLE, PushChoice.DISABLE, UpdateChoice.CLOSE],
  });
  const push = {
    status: PushStatus.OFF,
    enable: async () => PushStatus.ON,
    disable: async () => PushStatus.OFF,
  };
  await createUpdateSettings({ dialog, client, push, flow, installed: 'v1.2.0' })();
  assert.deepEqual(asked.map(({ options }) => options[1].label), [
    'Ativar notificações', 'Desativar notificações', 'Ativar notificações',
  ]);
});

test('o painel automático espera as janelas fecharem e desiste se a partida começou', async () => {
  const dialog = { isOpen: true };
  let pauses = 0;
  let isPlaying = false;
  const pause = async () => {
    pauses += 1;
    dialog.isOpen = pauses < 3;
  };
  const waitForRest = createRestWatch({ dialog, isPlaying: () => isPlaying, pause });
  assert.equal(await waitForRest(), true);
  assert.equal(pauses, 3);
  isPlaying = true;
  assert.equal(await waitForRest(), false);
});
