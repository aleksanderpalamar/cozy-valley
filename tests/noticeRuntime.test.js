import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PageMessage } from '../src/offline/messages.js';
import { createNoticeRuntime } from '../src/offline/noticeRuntime.js';

const SCOPE = 'https://jogo.test/';

const createScenario = ({ urls = [] } = {}) => {
  const calls = [];
  const windows = urls.map((url) => ({
    url,
    postMessage: ({ type }) => calls.push(type),
    focus: async () => calls.push('foco'),
  }));
  const runtime = createNoticeRuntime({
    registration: {
      showNotification: async (title, options) => calls.push({ title, ...options }),
      pushManager: { subscribe: async () => 'refeita' },
    },
    clients: { matchAll: async () => windows, openWindow: async (url) => calls.push(url) },
    api: {
      readKey: async () => 'chave',
      register: async (subscription) => calls.push(['registra', subscription]),
      unregister: async (subscription) => calls.push(['remove', subscription]),
    },
    scope: SCOPE,
  });
  return { runtime, calls };
};
const news = (content) => ({ json: () => JSON.parse(content) });

test('o aviso traz a versão e pede ao jogo aberto que procure a atualização', async () => {
  const { runtime, calls } = createScenario({ urls: [SCOPE, 'https://outro.test/'] });
  await runtime.receive(news('{"version":"1.2.0"}'));
  assert.equal(calls[0].title, 'Cozy Valley — Nova atualização disponível!');
  assert.equal(
    calls[0].body,
    'A versão v1.2.0 chegou ao vale. Abra o jogo para conhecer as novidades e atualizar quando desejar.',
  );
  assert.equal(calls[0].icon, 'https://jogo.test/icons/icon-192.png');
  assert.deepEqual(calls.slice(1), [PageMessage.SEARCH]);
});

test('conteúdo estranho nunca aparece na notificação', async () => {
  for (const data of [null, news('{'), news('{"version":"<b>oi</b>"}'), news('null')]) {
    const { runtime, calls } = createScenario();
    await runtime.receive(data);
    assert.match(calls[0].body, /^Uma versão nova chegou ao vale\./);
  }
});

test('tocar no aviso usa a janela aberta ou abre o jogo no painel', async () => {
  const opened = createScenario({ urls: [SCOPE] });
  let closed = 0;
  const notification = { close: () => (closed += 1) };
  await opened.runtime.open(notification);
  assert.deepEqual(opened.calls, [PageMessage.OPEN_UPDATE, 'foco']);
  const shut = createScenario();
  await shut.runtime.open(notification);
  assert.deepEqual(shut.calls, ['https://jogo.test/#atualizacao']);
  assert.equal(closed, 2);
});

test('inscrição trocada pelo navegador é registrada de novo', async () => {
  const { runtime, calls } = createScenario();
  await runtime.renew({ oldSubscription: 'antiga', newSubscription: 'nova' });
  await runtime.renew({});
  assert.deepEqual(calls, [['remove', 'antiga'], ['registra', 'nova'], ['registra', 'refeita']]);
});
