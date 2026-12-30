import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createNoticeApi } from '../src/push/noticeApi.js';
import { NoticeWish, PushStatus, createPushClient } from '../src/push/pushClient.js';
import { createPushInvite } from '../src/push/pushInvite.js';
import { PushChoice } from '../src/push/pushMessages.js';
import { PushSupport, resolvePushSupport } from '../src/push/pushSupport.js';

const KEY = 'AQID';

const createScenario = ({ permission = 'default', answer = 'granted', support = PushSupport.AVAILABLE, stored } = {}) => {
  const items = new Map(stored ? [['cozy-valley/update-notices', stored]] : []);
  const calls = [];
  const service = { key: KEY, accepts: true };
  const pushManager = {
    current: null,
    getSubscription: async () => pushManager.current,
    async subscribe({ userVisibleOnly, applicationServerKey }) {
      calls.push('inscreve');
      assert.equal(userVisibleOnly, true);
      pushManager.current = {
        endpoint: 'https://push.test/a',
        options: { applicationServerKey: Buffer.from(applicationServerKey, 'base64url') },
        unsubscribe: async () => {
          calls.push('cancela');
          pushManager.current = null;
        },
      };
      return pushManager.current;
    },
  };
  const page = {
    Notification: {
      permission,
      async requestPermission() {
        calls.push('pergunta');
        page.Notification.permission = answer;
        return answer;
      },
    },
    navigator: { serviceWorker: { getRegistration: async () => ({ active: {}, pushManager }) } },
  };
  const api = {
    readKey: async () => service.key,
    register: async () => (calls.push('registra'), service.accepts),
    unregister: async () => (calls.push('remove'), true),
  };
  const openStorage = () => ({
    getItem: (name) => items.get(name) ?? null,
    setItem: (name, value) => items.set(name, value),
  });
  return { push: createPushClient({ page, support, api, openStorage }), calls, service, page, pushManager };
};

test('ativar pede a permissão antes de tudo e registra a inscrição', async () => {
  const { push, calls } = createScenario();
  assert.equal(push.status, PushStatus.OFF);
  assert.deepEqual(calls, []);
  assert.equal(await push.enable(), PushStatus.ON);
  assert.deepEqual(calls, ['pergunta', 'inscreve', 'registra']);
});

test('negar ou fechar a pergunta do navegador não inscreve ninguém', async () => {
  for (const [answer, status] of [['denied', PushStatus.DENIED], ['default', PushStatus.OFF]]) {
    const { push, calls } = createScenario({ answer });
    assert.equal(await push.enable(), status);
    assert.deepEqual(calls, ['pergunta']);
    assert.equal(push.wasAsked, true);
  }
});

test('falha do serviço não deixa os avisos marcados como ativos', async () => {
  const { push, service } = createScenario();
  service.accepts = false;
  assert.equal(await push.enable(), PushStatus.FAILED);
  assert.equal(push.status, PushStatus.OFF);
  service.accepts = true;
  assert.equal(await push.enable(), PushStatus.ON);
});

test('desativar remove a inscrição no serviço e no navegador', async () => {
  const { push, calls, pushManager } = createScenario();
  await push.enable();
  assert.equal(await push.disable(), PushStatus.OFF);
  assert.deepEqual(calls.slice(-2), ['remove', 'cancela']);
  assert.equal(pushManager.current, null);
});

test('ao abrir, renova a inscrição e troca a que usa chave antiga', async () => {
  const { push, calls, service } = createScenario({ permission: 'granted', stored: NoticeWish.ON });
  await push.sync();
  await push.sync();
  assert.deepEqual(calls, ['inscreve', 'registra', 'registra']);
  service.key = 'BAUG';
  await push.sync();
  assert.deepEqual(calls.slice(3), ['cancela', 'inscreve', 'registra']);
});

test('permissão retirada depois aparece como bloqueada e não tenta renovar', async () => {
  const { push, calls } = createScenario({ permission: 'denied', stored: NoticeWish.ON });
  assert.equal(push.status, PushStatus.DENIED);
  await push.sync();
  assert.deepEqual(calls, []);
});

const inviteWith = async (options, choice, { isResting = true, key = KEY } = {}) => {
  const scenario = createScenario(options);
  scenario.service.key = key;
  const asked = [];
  const dialog = { ask: async (content) => (asked.push(content), choice) };
  const invite = createPushInvite({ push: scenario.push, dialog, waitForRest: async () => isResting });
  await invite();
  await invite();
  return { ...scenario, asked };
};

test('o convite explica antes de pedir e vale uma vez só', async () => {
  const accepted = await inviteWith({}, PushChoice.ENABLE);
  assert.deepEqual(accepted.asked[0].options.map(({ label }) => label), ['Ativar notificações', 'Agora não']);
  assert.equal(accepted.asked.length, 1);
  assert.equal(accepted.push.status, PushStatus.ON);
  const later = await inviteWith({}, PushChoice.LATER);
  assert.equal(later.asked.length, 1);
  assert.deepEqual(later.calls, []);
  const denied = await inviteWith({ answer: 'denied' }, PushChoice.ENABLE);
  assert.match(denied.asked[1].text, /bloqueando/);
  assert.equal(denied.asked.length, 2);
});

test('sem serviço, sem suporte ou no meio de outra coisa, o convite espera', async () => {
  assert.equal((await inviteWith({}, null, { key: null })).asked.length, 0);
  assert.equal((await inviteWith({}, null, { isResting: false })).asked.length, 0);
  assert.equal((await inviteWith({ support: PushSupport.UNSUPPORTED }, null)).asked.length, 0);
});

test('cada navegador recebe a orientação que vale para ele', () => {
  const iphone = { userAgent: 'iPhone', platform: 'iPhone', maxTouchPoints: 5, serviceWorker: {} };
  assert.equal(resolvePushSupport({ PushManager: {}, Notification: {}, navigator: iphone }), PushSupport.AVAILABLE);
  assert.equal(resolvePushSupport({ navigator: iphone }), PushSupport.NEEDS_INSTALL);
  assert.equal(resolvePushSupport({ navigator: { ...iphone, standalone: true } }), PushSupport.UNSUPPORTED);
  assert.equal(resolvePushSupport({ navigator: { userAgent: 'X11', platform: 'Linux' } }), PushSupport.UNSUPPORTED);
});

test('o pedido leva só o necessário, e erro de rede vira resposta', async () => {
  const requests = [];
  const api = createNoticeApi({
    baseUrl: '/',
    fetch: async (address, options) => {
      requests.push([address, options.method, options.body]);
      return new Response(null, { status: 204 });
    },
  });
  const keys = { p256dh: 'a', auth: 'b' };
  const subscription = { endpoint: 'e', toJSON: () => ({ endpoint: 'e', expirationTime: null, keys }) };
  assert.equal(await api.register(subscription), true);
  assert.equal(await api.unregister(subscription), true);
  assert.deepEqual(requests, [
    ['/api/avisos/inscricoes', 'POST', JSON.stringify({ endpoint: 'e', keys })],
    ['/api/avisos/inscricoes', 'DELETE', '{"endpoint":"e"}'],
  ]);
  const offline = createNoticeApi({ baseUrl: '/', fetch: async () => Promise.reject(new TypeError()) });
  assert.equal(await offline.readKey(), null);
  assert.equal(await offline.register(subscription), false);
  const page = createNoticeApi({ baseUrl: '/', fetch: async () => new Response('<html>') });
  assert.equal(await page.readKey(), null);
});
