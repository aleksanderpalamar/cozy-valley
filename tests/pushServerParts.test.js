import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { Delivery, createPushSender } from '../server/pushSender.js';
import { createRateLimit } from '../server/rateLimit.js';
import { readSettings } from '../server/settings.js';
import { encryptMessage } from '../server/encryptMessage.js';
import { isPushEndpoint } from '../server/subscriptionCheck.js';
import { KEPT_DAYS, StoreOutcome, createSubscriptionStore } from '../server/subscriptionStore.js';
import { createVapid, createVapidKeys } from '../server/vapid.js';
import { isNewer, readVersion } from '../server/versions.js';
import { createReceiver } from './support/pushScenario.js';

const DAY_MS = 86_400_000;
const { subscription } = createReceiver();

const deliver = async (outcomes) => {
  const waits = [];
  const answers = [...outcomes];
  const send = createPushSender({
    vapid: createVapid({ keys: createVapidKeys(), subject: 'https://jogo.test' }),
    pause: async (ms) => void waits.push(ms),
    fetch: async () => {
      const status = answers.shift();
      if (status === null) throw new TypeError('sem rede');
      return new Response(null, { status });
    },
  });
  return { delivery: await send(subscription, { version: '1.0.0' }), waits, unused: answers.length };
};

test('falha de rede e serviço ocupado são tentados de novo, com intervalo crescente', async () => {
  assert.deepEqual(await deliver([null, 503, 201]), { delivery: Delivery.SENT, waits: [1000, 2000], unused: 0 });
  assert.deepEqual(await deliver([429, null, 500, 201]), { delivery: Delivery.FAILED, waits: [1000, 2000], unused: 1 });
  assert.deepEqual(await deliver([410, 201]), { delivery: Delivery.GONE, waits: [], unused: 1 });
  assert.deepEqual(await deliver([403, 201]), { delivery: Delivery.REFUSED, waits: [], unused: 1 });
});

test('a lista tem limite, renova sem duplicar e esquece quem não volta', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'cozy-lista-'));
  t.after(() => rm(directory, { recursive: true }));
  let time = 1000 * DAY_MS;
  const open = () => createSubscriptionStore({ directory, limit: 1, now: () => time });
  const store = await open();
  const other = createReceiver('b').subscription;
  assert.equal(await store.save(subscription), StoreOutcome.STORED);
  assert.equal(await store.save(other), StoreOutcome.FULL);
  await store.noteDelivery(subscription.endpoint, '1.0.0');
  assert.equal(await store.save(subscription), StoreOutcome.STORED);
  const reopened = await open();
  assert.deepEqual((await reopened.list()).map(({ lastVersion }) => lastVersion), ['1.0.0']);
  time += (KEPT_DAYS + 1) * DAY_MS;
  assert.deepEqual(await reopened.list(), []);
  await reopened.noteDelivery(subscription.endpoint, '2.0.0');
  assert.equal(reopened.size, 0);
});

test('só os serviços de push conhecidos recebem pedidos', () => {
  [
    'https://fcm.googleapis.com/fcm/send/a', 'https://updates.push.services.mozilla.com/wpush/v2/a',
    'https://web.push.apple.com/a', 'https://wns2-am3p.notify.windows.com/w/?token=a',
  ].forEach((address) => assert.equal(isPushEndpoint(address), true, address));
  ['https://localhost/a', 'https://evilpush.apple.com/a', 'https://notify.windows.com.br/a', 'ftp://fcm.googleapis.com', '', null]
    .forEach((address) => assert.equal(isPushEndpoint(address), false, String(address)));
});

test('versões são comparadas por número', () => {
  assert.equal(isNewer('0.10.0', '0.9.9'), true);
  assert.equal(isNewer('0.9.9', '0.10.0'), false);
  assert.equal(isNewer('1.0.0', '1.0.0'), false);
  assert.equal(isNewer('1.0.0', null), true);
  assert.equal(readVersion('1.0.0\n'), '1.0.0');
  ['1.0', 'v1.0.0', '1.0.0-rc1', '01.0.0', null].forEach((text) => assert.equal(readVersion(text), null));
});

test('a frequência volta a ser liberada na janela seguinte', () => {
  let time = 0;
  const isAllowed = createRateLimit({ limit: 2, windowMs: 100, now: () => time });
  assert.deepEqual([isAllowed(), isAllowed(), isAllowed()], [true, true, false]);
  time = 100;
  assert.equal(isAllowed(), true);
});

test('o serviço não abre com configuração incompleta', () => {
  const environment = {
    AVISOS_SITE: 'https://jogo.test/', AVISOS_REPOSITORIO: 'dona/jogo', AVISOS_CHAVES: '/c', AVISOS_DADOS: '/d', AVISOS_VERSAO: '/v',
  };
  assert.deepEqual(readSettings(environment), {
    site: 'https://jogo.test', repository: 'dona/jogo', keysFile: '/c', directory: '/d', versionFile: '/v', port: 8787,
  });
  [{ AVISOS_SITE: 'http://jogo.test' }, { AVISOS_REPOSITORIO: 'jogo' }, { AVISOS_PORTA: '0' }, { AVISOS_DADOS: '' }]
    .forEach((changes) => assert.throws(() => readSettings({ ...environment, ...changes }), /AVISOS_/));
});

test('a cifra segue o exemplo oficial da RFC 8291', () => {
  const bytes = (text) => Buffer.from(text, 'base64url');
  const receiver = createReceiver('rfc', {
    privateKey: bytes('q1dXpw3UpT5VOmu_cf_v6ih07Aems3njxI-JWgLcM94'),
    auth: bytes('BTBZMqHH6r4Tts7J_aSIgg'),
  });
  const message = 'When I grow up, I want to be a watermelon';
  const example = [
    'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27ml',
    'mlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPT',
    'pK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN',
  ].join('');
  assert.equal(receiver.receive(bytes(example)), message);
  assert.equal(receiver.receive(encryptMessage(message, receiver.subscription.keys)), message);
});
