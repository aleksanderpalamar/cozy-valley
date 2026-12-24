import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createPrecache } from '../src/offline/precache.js';
import { SCOPE, createBuild, createFakeCaches, createServer } from './support/fakeCaches.js';

const FIRST = { '': 'html1', 'assets/a.js': 'a1', 'assets/props.png': 'p1' };
const SECOND = { '': 'html2', 'assets/b.js': 'b2', 'assets/props.png': 'p2' };

const createScenario = () => {
  const server = createServer(FIRST);
  const caches = createFakeCaches(server);
  const precacheOf = (version, contents) =>
    createPrecache({ caches, build: createBuild(version, contents), scope: SCOPE });
  return { server, caches, first: precacheOf('1', FIRST), second: precacheOf('2', SECOND) };
};
const bodyOf = async (precache, path) => (await precache.match(SCOPE + path))?.body;

test('guarda todos os arquivos da versão, pedidos direto ao servidor', async () => {
  const { first, server } = createScenario();
  assert.equal(await first.isComplete(), false);
  assert.equal(await first.install(), true);
  assert.equal(await first.isComplete(), true);
  assert.equal(server.requests.length, 3);
  assert.equal(await bodyOf(first, 'assets/a.js'), 'a1');
});

test('se um arquivo falhar, a versão não fica disponível nem deixa sobras', async () => {
  const { first, server, caches } = createScenario();
  delete server.contents['assets/props.png'];
  assert.equal(await first.install(), false);
  assert.equal(await first.isComplete(), false);
  assert.deepEqual(await caches.keys(), []);
});

test('recusa arquivo de outra versão com o mesmo nome', async () => {
  const { first, server } = createScenario();
  server.contents['assets/props.png'] = 'p2';
  assert.equal(await first.install(), false);
});

test('uma atualização que falha preserva a versão anterior inteira', async () => {
  const { first, second, server } = createScenario();
  await first.install();
  server.contents = { ...SECOND, 'assets/b.js': 'cortado' };
  assert.equal(await second.install(), false);
  assert.equal(await first.isComplete(), true);
  assert.equal(await bodyOf(first, 'assets/props.png'), 'p1');
});

test('as duas versões convivem sem se misturar até a limpeza', async () => {
  const { first, second, server } = createScenario();
  await first.install();
  server.contents = SECOND;
  await second.install();
  assert.equal(await bodyOf(first, 'assets/props.png'), 'p1');
  assert.equal(await bodyOf(second, 'assets/props.png'), 'p2');
  assert.equal(await bodyOf(second, 'assets/a.js'), undefined);
});

test('a limpeza remove só caches antigos do Cozy Valley', async () => {
  const { first, second, server, caches } = createScenario();
  await first.install();
  await caches.open('outro-site-v1');
  server.contents = SECOND;
  await second.install();
  await second.removeObsolete();
  assert.equal(await first.isComplete(), false);
  assert.equal(await second.isComplete(), true);
  assert.equal(await caches.has('outro-site-v1'), true);
});

test('sem a versão nova completa, nada antigo é removido', async () => {
  const { first, second } = createScenario();
  await first.install();
  await second.removeObsolete();
  assert.equal(await first.isComplete(), true);
});

test('reinstalar uma versão já em uso e falhar não a apaga', async () => {
  const { first, server } = createScenario();
  await first.install();
  server.isOnline = false;
  assert.equal(await first.install(), false);
  assert.equal(await first.isComplete(), true);
});
