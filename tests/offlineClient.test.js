import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WorkerMessage } from '../src/offline/messages.js';
import { OfflineStatus, createOfflineClient } from '../src/offline/offlineClient.js';

const flush = () => new Promise((resolve) => setImmediate(resolve));

const createWorker = (state) => Object.assign(new EventTarget(), { state });
const advance = (worker, state) => {
  worker.state = state;
  worker.dispatchEvent(new Event('statechange'));
};

const createScenario = ({ active = null, waiting = null } = {}) => {
  const registration = Object.assign(new EventTarget(), {
    active,
    waiting,
    installing: null,
    updates: 0,
    update: async () => void (registration.updates += 1),
  });
  const container = Object.assign(new EventTarget(), {
    failure: null,
    register: async () => {
      if (container.failure) throw container.failure;
      return registration;
    },
  });
  const replies = { [WorkerMessage.CHECK]: { isReady: true }, [WorkerMessage.APPLY]: { isApplied: true } };
  const statuses = [];
  const sent = [];
  const page = { reloads: 0, isPlaying: false };
  const client = createOfflineClient({
    container,
    workerUrl: '/sw.js',
    send: async (worker, message) => (sent.push([worker, message.type]), replies[message.type]),
    isPlaying: () => page.isPlaying,
    reload: () => (page.reloads += 1),
    onStatus: (status) => statuses.push(status),
  });
  const install = (state = 'installing') => {
    const worker = createWorker(state);
    registration.installing = worker;
    registration.dispatchEvent(new Event('updatefound'));
    return worker;
  };
  return { registration, container, replies, statuses, sent, page, client, install };
};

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

test('aplicar recarrega uma única vez, depois que a versão nova assume', async () => {
  const waiting = createWorker('installed');
  const { client, container, page, sent } = createScenario({
    active: createWorker('activated'),
    waiting,
  });
  await client.connect();
  await client.applyUpdate();
  assert.deepEqual(sent.at(-1), [waiting, WorkerMessage.APPLY]);
  assert.equal(page.reloads, 0);
  container.dispatchEvent(new Event('controllerchange'));
  container.dispatchEvent(new Event('controllerchange'));
  assert.equal(page.reloads, 1);
});

test('durante uma partida, nada é aplicado', async () => {
  const { client, page, sent } = createScenario({
    active: createWorker('activated'),
    waiting: createWorker('installed'),
  });
  await client.connect();
  page.isPlaying = true;
  await client.applyUpdate();
  assert.equal(sent.some(([, type]) => type === WorkerMessage.APPLY), false);
});

test('com outra aba aberta, avisa e não recarrega', async () => {
  const { client, container, page, replies, statuses } = createScenario({
    active: createWorker('activated'),
    waiting: createWorker('installed'),
  });
  replies[WorkerMessage.APPLY] = { isApplied: false };
  await client.connect();
  await client.applyUpdate();
  container.dispatchEvent(new Event('controllerchange'));
  assert.equal(statuses.at(-1), OfflineStatus.UPDATE_BLOCKED);
  assert.equal(page.reloads, 0);
});

test('quando o worker assume a primeira visita, a página não recarrega', async () => {
  const { client, container, page } = createScenario();
  await client.connect();
  container.dispatchEvent(new Event('controllerchange'));
  assert.equal(page.reloads, 0);
});
