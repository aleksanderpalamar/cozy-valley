import assert from 'node:assert/strict';
import { createPublicKey, verify } from 'node:crypto';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { createPipeline, createReceiver, startService } from './support/pushScenario.js';

test('uma versão no ar chega a cada inscrição, cifrada e assinada', async (t) => {
  const { subscribe, send, announce, pushes } = await startService(t);
  const receivers = [createReceiver('a'), createReceiver('b')];
  for (const { subscription } of receivers) assert.equal((await subscribe(subscription)).status, 204);
  const response = await announce('1.2.0');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { versao: '1.2.0', result: 'enviado', sent: 2, gone: 0, refused: 0, failed: 0 });
  receivers.forEach(({ subscription, read }) => {
    const { body } = pushes.find(({ endpoint }) => endpoint === subscription.endpoint);
    assert.deepEqual(read(body), { version: '1.2.0' });
    assert.equal(body.includes('1.2.0'), false);
  });

  const { chave } = await (await send('GET', '/chave')).json();
  const [, proof, key] = pushes[0].headers.authorization.match(/^vapid t=(.+), k=(.+)$/);
  assert.equal(key, chave);
  const point = Buffer.from(chave, 'base64url');
  const jwk = { kty: 'EC', crv: 'P-256', x: point.subarray(1, 33).toString('base64url'), y: point.subarray(33).toString('base64url') };
  const [header, claims, signature] = proof.split('.');
  assert.equal(
    verify('sha256', Buffer.from(`${header}.${claims}`), { key: createPublicKey({ key: jwk, format: 'jwk' }), dsaEncoding: 'ieee-p1363' }, Buffer.from(signature, 'base64url')),
    true,
  );
  assert.equal(JSON.parse(Buffer.from(claims, 'base64url')).aud, 'https://fcm.googleapis.com');
});

test('repetir o disparo não repete o aviso, nem ao mesmo tempo nem depois', async (t) => {
  const { subscribe, announce, pushes, publish } = await startService(t);
  await subscribe(createReceiver().subscription);
  const answers = await Promise.all([announce('1.2.0'), announce('1.2.0')]);
  assert.deepEqual(answers.map(({ status }) => status), [200, 200]);
  assert.equal((await (await announce('1.2.0')).json()).result, 'ja-enviado');
  assert.equal(pushes.length, 1);
  await subscribe(createReceiver('nova').subscription);
  await announce('1.2.0');
  assert.equal(pushes.length, 1);
  await publish('1.3.0');
  await announce('1.3.0');
  assert.equal(pushes.length, 3);
});

test('envio incompleto falha o job, e repetir alcança só quem faltou', async (t) => {
  let isDown = true;
  const answer = (address) => (isDown && address.endsWith('/b') ? 503 : 201);
  const { subscribe, announce, pushes } = await startService(t, { answer });
  for (const name of ['a', 'b']) await subscribe(createReceiver(name).subscription);
  const first = await announce('1.2.0');
  assert.equal(first.status, 502);
  assert.deepEqual(await first.json(), { versao: '1.2.0', result: 'incompleto', sent: 1, gone: 0, refused: 0, failed: 1 });
  isDown = false;
  assert.equal((await announce('1.2.0')).status, 200);
  assert.deepEqual(pushes.map(({ endpoint }) => endpoint.at(-1)).sort(), ['a', 'b', 'b', 'b', 'b']);
});

test('uma inscrição recusada não prende a release, mas recusa geral falha o job', async (t) => {
  let refusedName = 'b';
  const answer = (address) => (address.endsWith(refusedName) ? 403 : 201);
  const { subscribe, announce, publish } = await startService(t, { answer });
  for (const name of ['a', 'b']) await subscribe(createReceiver(name).subscription);
  const first = await announce('1.2.0');
  assert.equal(first.status, 200);
  assert.equal((await first.json()).refused, 1);
  refusedName = '';
  await publish('1.3.0');
  assert.equal((await announce('1.3.0')).status, 502);
});

test('inscrição expirada ou revogada sai da lista', async (t) => {
  const answer = (address) => (address.endsWith('/a') ? 410 : 404);
  const { subscribe, announce, directory } = await startService(t, { answer });
  for (const name of ['a', 'b']) await subscribe(createReceiver(name).subscription);
  assert.equal((await (await announce('1.2.0')).json()).gone, 2);
  assert.deepEqual(await readdir(join(directory, 'inscricoes')), []);
});

test('desativar remove a inscrição e o que é guardado não identifica ninguém', async (t) => {
  const { subscribe, send, directory } = await startService(t);
  const { subscription } = createReceiver();
  await subscribe({ ...subscription, nome: 'Lia', expirationTime: null });
  const folder = join(directory, 'inscricoes');
  const [name] = await readdir(folder);
  const record = JSON.parse(await readFile(join(folder, name), 'utf8'));
  assert.deepEqual(Object.keys(record).sort(), ['endpoint', 'keys', 'lastVersion', 'seenOn']);
  assert.equal((await stat(join(folder, name))).mode & 0o077, 0);
  assert.equal((await send('DELETE', '/inscricoes', { endpoint: subscription.endpoint })).status, 204);
  assert.deepEqual(await readdir(folder), []);
});

test('só a Release do próprio repositório dispara o aviso', async (t) => {
  const { subscribe, announce, send, pipeline, pushes } = await startService(t);
  await subscribe(createReceiver().subscription);
  const stranger = createPipeline();
  const seconds = Date.now() / 1000;
  const proofs = [
    stranger.prove('1.2.0'),
    pipeline.prove('1.2.0', { repository: 'outra/copia' }),
    pipeline.prove('1.2.0', { aud: 'https://outro.test' }),
    pipeline.prove('1.2.0', { iss: 'https://outro.test' }),
    pipeline.prove('1.2.0', { event_name: 'pull_request' }),
    pipeline.prove('1.2.0', { ref: 'refs/heads/main' }),
    pipeline.prove('1.2.0', { workflow_ref: 'dona/jogo/.github/workflows/outro.yml@refs/tags/v1.2.0' }),
    pipeline.prove('1.2.0', { exp: seconds - 120 }),
    pipeline.prove('1.2.0', { nbf: seconds + 600 }),
    pipeline.prove('1.2.0', {}, { header: { alg: 'none' } }),
    pipeline.prove('1.2.0', {}, { header: { kid: 'outra' } }),
    pipeline.prove('1.2.0-beta'),
    'a.b.c',
    'x'.repeat(9000),
  ];
  for (const proof of proofs) assert.equal((await announce('1.2.0', proof)).status, 403);
  assert.equal((await send('POST', '/versoes', { version: '1.2.0' })).status, 403);
  assert.equal(pushes.length, 0);
});

test('versão que não está no ar não é anunciada', async (t) => {
  const { subscribe, announce, pushes, publish } = await startService(t, { live: '1.1.0' });
  await subscribe(createReceiver().subscription);
  assert.equal((await announce('1.2.0')).status, 409);
  assert.equal(pushes.length, 0);
  await publish('1.2.0');
  assert.equal((await announce('1.2.0')).status, 200);
});

test('pedidos inválidos são recusados sem detalhes', async (t) => {
  const { send, subscribe } = await startService(t);
  const { subscription } = createReceiver();
  const { endpoint, keys } = subscription;
  const refused = [
    {}, null, { endpoint }, { ...subscription, keys: { ...keys, auth: 'curta' } },
    { ...subscription, keys: { ...keys, p256dh: Buffer.alloc(65, 4).toString('base64url') } },
    ...['http://fcm.googleapis.com/a', 'https://127.0.0.1/a', 'https://fcm.googleapis.com.outro.test/a',
      'https://fcm.googleapis.com:8443/a', 'https://eu@fcm.googleapis.com/a', `https://fcm.googleapis.com/${'a'.repeat(1100)}`]
      .map((address) => ({ endpoint: address, keys })),
    { ...subscription, extra: 'a'.repeat(5000) },
  ];
  for (const value of refused) assert.equal((await subscribe(value)).status, 400);
  assert.equal((await send('POST', '/inscricoes', subscription, { 'content-type': 'text/plain' })).status, 400);
  assert.equal((await send('DELETE', '/inscricoes', { endpoint: 'https://outro.test' })).status, 400);
  assert.equal((await send('GET', '/inscricoes')).status, 404);
});

test('os registros mostram só quantidades', async (t) => {
  const { subscribe, announce, logs } = await startService(t);
  await subscribe(createReceiver().subscription);
  await announce('1.2.0');
  assert.deepEqual(logs, ['{"versao":"1.2.0","result":"enviado","sent":1,"gone":0,"refused":0,"failed":0}']);
});
