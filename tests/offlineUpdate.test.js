import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WorkerMessage } from '../src/offline/messages.js';
import { OfflineStatus, SearchOutcome, UpdateOutcome } from '../src/offline/offlineStates.js';
import { advance, createScenario, createWorker } from './support/offlineScenario.js';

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

test('durante uma partida, aplicar é uma escolha de quem joga', async () => {
  const { client, container, page } = createScenario({
    active: createWorker('activated'),
    waiting: createWorker('installed'),
  });
  await client.connect();
  page.isPlaying = true;
  container.dispatchEvent(new Event('controllerchange'));
  assert.equal(page.reloads, 0);
  assert.equal(await client.applyUpdate(), UpdateOutcome.APPLIED);
  container.dispatchEvent(new Event('controllerchange'));
  assert.equal(page.reloads, 1);
});

test('se a versão nova assume sem avisar, a página recarrega depois de um tempo', async () => {
  const { client, page, timers } = createScenario({
    active: createWorker('activated'),
    waiting: createWorker('installed'),
  });
  await client.connect();
  await client.applyUpdate();
  timers.forEach((action) => action());
  assert.equal(page.reloads, 1);
});

test('versão nova que não responde não recarrega nada', async () => {
  const { client, page, replies } = createScenario({
    active: createWorker('activated'),
    waiting: createWorker('installed'),
  });
  await client.connect();
  replies[WorkerMessage.APPLY] = null;
  assert.equal(await client.applyUpdate(), UpdateOutcome.FAILED);
  assert.equal(page.reloads, 0);
  const idle = createScenario({ active: createWorker('activated') });
  await idle.client.connect();
  assert.equal(await idle.client.applyUpdate(), UpdateOutcome.NONE);
});

test('procurar espera o download terminar e diz o que encontrou', async () => {
  const searchWith = async (finish) => {
    const { client, registration } = createScenario({ active: createWorker('activated') });
    registration.update = async () => finish(registration);
    return client.search();
  };
  const download = (state) => (registration) => {
    const worker = createWorker('installing');
    registration.installing = worker;
    registration.dispatchEvent(new Event('updatefound'));
    setImmediate(() => {
      registration.installing = null;
      registration.waiting = state === 'installed' ? worker : null;
      advance(worker, state);
    });
  };
  assert.equal(await searchWith(() => {}), SearchOutcome.CURRENT);
  assert.equal(await searchWith(download('installed')), SearchOutcome.READY);
  assert.equal(await searchWith(download('redundant')), SearchOutcome.FAILED);
  assert.equal(await searchWith(() => { throw new TypeError('sem rede'); }), SearchOutcome.OFFLINE);
});

test('as novidades vêm da versão que está esperando ou da instalada', async () => {
  const [active, waiting] = [createWorker('activated'), createWorker('installed')];
  const { client, registration, replies, sent } = createScenario({ active, waiting });
  replies[WorkerMessage.DESCRIBE] = { version: '2.0.0' };
  assert.equal(await client.describeNewest(), null);
  await client.connect();
  assert.deepEqual(await client.describeNewest(), { version: '2.0.0' });
  assert.deepEqual(sent.at(-1), [waiting, WorkerMessage.DESCRIBE]);
  registration.waiting = null;
  await client.describeNewest();
  assert.deepEqual(sent.at(-1), [active, WorkerMessage.DESCRIBE]);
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
