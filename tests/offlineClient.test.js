import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WorkerMessage } from '../src/offline/messages.js';
import { OfflineStatus } from '../src/offline/offlineStates.js';
import { advance, createScenario, createWorker, flush } from './support/offlineScenario.js';

test('primeira visita: prepara, conclui o cache e só então anuncia que está pronto', async () => {
  const { client, registration, statuses, install } = createScenario();
  await client.connect();
  const worker = install();
  assert.equal(statuses.at(-1), OfflineStatus.PREPARING);
  registration.installing = null;
  registration.active = worker;
  advance(worker, 'activated');
  await flush();
  assert.equal(statuses.at(-1), OfflineStatus.READY);
  assert.equal(statuses.filter((status) => status === OfflineStatus.READY).length, 1);
});

test('cache inicial interrompido: avisa e tenta de novo quando a conexão volta', async () => {
  const { client, registration, statuses, install } = createScenario();
  await client.connect();
  const worker = install();
  registration.installing = null;
  advance(worker, 'redundant');
  await flush();
  assert.equal(statuses.at(-1), OfflineStatus.INCOMPLETE);
  await client.connect();
  assert.equal(registration.updates, 2);
});

test('se o cache sumiu e não pôde ser refeito, não promete jogo offline', async () => {
  const { client, replies, statuses } = createScenario({ active: createWorker('activated') });
  replies[WorkerMessage.CHECK] = { isReady: false };
  await client.connect();
  assert.equal(statuses.at(-1), OfflineStatus.INCOMPLETE);
});

test('reabrir sem internet continua pronto, sem erro', async () => {
  const { client, registration, statuses } = createScenario({ active: createWorker('activated') });
  registration.update = async () => {
    throw new TypeError('sem rede');
  };
  await client.connect();
  assert.equal(statuses.at(-1), OfflineStatus.READY);
});

test('registro recusado pelo navegador não interrompe o jogo', async () => {
  const { client, container, statuses } = createScenario();
  container.failure = new Error('recusado');
  await assert.doesNotReject(client.connect());
  assert.equal(statuses.at(-1), OfflineStatus.INCOMPLETE);
});

test('versão nova baixada fica esperando a escolha do jogador', async () => {
  const { client, registration, statuses, install, page } = createScenario({
    active: createWorker('activated'),
  });
  await client.connect();
  const worker = install();
  registration.installing = null;
  registration.waiting = worker;
  advance(worker, 'installed');
  await flush();
  assert.equal(statuses.at(-1), OfflineStatus.UPDATE_READY);
  assert.equal(page.reloads, 0);
});

test('atualização com falha mantém a versão atual e informa', async () => {
  const { client, registration, statuses, install } = createScenario({
    active: createWorker('activated'),
  });
  await client.connect();
  const worker = install();
  registration.installing = null;
  advance(worker, 'redundant');
  await flush();
  assert.equal(statuses.at(-1), OfflineStatus.UPDATE_FAILED);
});

test('quando o worker assume a primeira visita, a página não recarrega', async () => {
  const { client, container, page } = createScenario();
  await client.connect();
  container.dispatchEvent(new Event('controllerchange'));
  assert.equal(page.reloads, 0);
});
