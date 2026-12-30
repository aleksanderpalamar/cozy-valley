import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WorkerMessage } from '../src/offline/messages.js';
import { createPrecache } from '../src/offline/precache.js';
import { createWorkerRuntime } from '../src/offline/workerRuntime.js';
import { SCOPE, createBuild, createFakeCaches, createServer } from './support/fakeCaches.js';

const CONTENTS = { '': 'html', 'assets/a.js': 'a' };

const createScenario = ({ windows = 1, contents = CONTENTS } = {}) => {
  const server = createServer(contents);
  const caches = createFakeCaches(server);
  const calls = [];
  const runtime = createWorkerRuntime({
    precache: createPrecache({ caches, build: createBuild('1', contents), scope: SCOPE }),
    release: { version: '1.0.0', summary: 'Resumo.', highlights: [] },
    scope: SCOPE,
    fetch: server.fetch,
    clients: {
      claim: async () => calls.push('assumir'),
      matchAll: async () => [
        ...Array.from({ length: windows }, () => ({ url: SCOPE })),
        { url: 'https://cozy.test.outro/' },
      ],
    },
    skipWaiting: async () => calls.push('ativar'),
  });
  return { server, caches, calls, runtime };
};
const get = (path, options = {}) => ({ url: SCOPE + path, method: 'GET', mode: 'cors', ...options });
const visit = (path) => get(path, { mode: 'navigate' });

test('com o cache pronto, o jogo inteiro abre sem servidor', async () => {
  const { runtime, server } = createScenario();
  await runtime.install();
  server.isOnline = false;
  for (const request of [visit(''), visit('index.html'), visit('?a=1#b')]) {
    assert.equal((await runtime.respond(runtime.resolve(request), request)).body, 'html');
  }
  const script = get('assets/a.js');
  assert.equal((await runtime.respond(runtime.resolve(script), script)).body, 'a');
});

test('uma página guardada junto com o jogo abre sem servidor', async () => {
  const { runtime, server } = createScenario({ contents: { ...CONTENTS, 'licencas.html': 'licenças' } });
  await runtime.install();
  server.isOnline = false;
  const request = visit('licencas.html');
  assert.equal((await runtime.respond(runtime.resolve(request), request)).body, 'licenças');
});

test('só responde pelo que é do jogo', () => {
  const { runtime } = createScenario();
  const foreign = [
    { url: 'https://outro.test/assets/a.js', method: 'GET', mode: 'cors' },
    get('assets/a.js', { method: 'POST' }),
    get('assets/desconhecido.png'),
    visit('outra-pagina'),
  ];
  foreign.forEach((request) => assert.equal(runtime.resolve(request), null));
});

test('sem cache e com internet, busca no servidor', async () => {
  const { runtime } = createScenario();
  const request = get('assets/a.js');
  assert.equal((await runtime.respond(runtime.resolve(request), request)).body, 'a');
});

test('sem cache e sem internet, a visita recebe uma explicação', async () => {
  const { runtime, server } = createScenario();
  server.isOnline = false;
  const page = await runtime.respond(runtime.resolve(visit('')), visit(''));
  assert.equal(page.status, 503);
  assert.match(page.headers.get('content-type'), /text\/html/);
  assert.match(await page.text(), /internet/);

  const script = get('assets/a.js');
  assert.equal((await runtime.respond(runtime.resolve(script), script)).type, 'error');
});

test('uma instalação incompleta é recusada', async () => {
  const { runtime, server } = createScenario();
  server.isOnline = false;
  await assert.rejects(runtime.install());
});

test('ao ativar, limpa os caches antigos antes de assumir as páginas', async () => {
  const { runtime, caches, calls } = createScenario();
  await caches.open('cozy-valley-cache-0');
  await runtime.install();
  await runtime.activate();
  assert.deepEqual(await caches.keys(), ['cozy-valley-cache-1']);
  assert.deepEqual(calls, ['assumir']);
});

test('ao ser perguntado, confirma o cache ou o refaz se tiver sido apagado', async () => {
  const { runtime, server, caches } = createScenario();
  assert.deepEqual(await runtime.receive({ type: WorkerMessage.CHECK }), { isReady: true });
  await caches.delete('cozy-valley-cache-1');
  server.isOnline = false;
  assert.deepEqual(await runtime.receive({ type: WorkerMessage.CHECK }), { isReady: false });
});

test('só aplica a atualização se não houver outra aba do jogo', async () => {
  const alone = createScenario();
  assert.deepEqual(await alone.runtime.receive({ type: WorkerMessage.APPLY }), { isApplied: true });
  assert.deepEqual(alone.calls, ['ativar']);

  const crowded = createScenario({ windows: 2 });
  const reply = await crowded.runtime.receive({ type: WorkerMessage.APPLY });
  assert.deepEqual(reply, { isApplied: false });
  assert.deepEqual(crowded.calls, []);
});

test('mensagem desconhecida não faz nada', async () => {
  const { runtime, calls } = createScenario();
  assert.equal(await runtime.receive(undefined), null);
  assert.equal(await runtime.receive({ type: 'x' }), null);
  assert.deepEqual(calls, []);
});

test('a versão que espera conta as próprias novidades', async () => {
  const { runtime } = createScenario();
  const release = await runtime.receive({ type: WorkerMessage.DESCRIBE });
  assert.deepEqual(release, { version: '1.0.0', summary: 'Resumo.', highlights: [] });
});
