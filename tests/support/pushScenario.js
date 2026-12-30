import { createDecipheriv, createECDH, createSign, generateKeyPairSync, hkdfSync, randomBytes } from 'node:crypto';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createService } from '../../server/createService.js';
import { createVapidKeys } from '../../server/vapid.js';

export const SITE = 'https://jogo.test';
export const REPOSITORY = 'dona/jogo';
const ISSUER = 'https://token.actions.githubusercontent.com';
const derive = (...options) => Buffer.from(hkdfSync('sha256', ...options));

export const createReceiver = (name = 'a', { privateKey, auth = randomBytes(16) } = {}) => {
  const pair = createECDH('prime256v1');
  if (privateKey) pair.setPrivateKey(privateKey);
  else pair.generateKeys();
  const publicKey = pair.getPublicKey();
  const endpoint = `https://fcm.googleapis.com/fcm/send/${name}`;
  const receive = (body) => {
    const [salt, senderKey, sealed] = [body.subarray(0, 16), body.subarray(21, 86), body.subarray(86)];
    const info = Buffer.concat([Buffer.from('WebPush: info\0'), publicKey, senderKey]);
    const secret = derive(pair.computeSecret(senderKey), auth, info, 32);
    const key = derive(secret, salt, 'Content-Encoding: aes128gcm\0', 16);
    const nonce = derive(secret, salt, 'Content-Encoding: nonce\0', 12);
    const cipher = createDecipheriv('aes-128-gcm', key, nonce);
    cipher.setAuthTag(sealed.subarray(-16));
    const text = Buffer.concat([cipher.update(sealed.subarray(0, -16)), cipher.final()]);
    return text.subarray(0, text.lastIndexOf(2)).toString();
  };
  return {
    subscription: { endpoint, keys: { p256dh: publicKey.toString('base64url'), auth: auth.toString('base64url') } },
    read: (body) => JSON.parse(receive(body)),
    receive,
  };
};

export const createPipeline = () => {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const claimsFor = (version) => {
    const ref = `refs/tags/v${version}`;
    const seconds = Date.now() / 1000;
    return {
      iss: ISSUER, aud: SITE, repository: REPOSITORY, event_name: 'push', ref,
      workflow_ref: `${REPOSITORY}/.github/workflows/release.yml@${ref}`, nbf: seconds - 5, exp: seconds + 300,
    };
  };
  return {
    jwks: { keys: [{ ...publicKey.export({ format: 'jwk' }), kid: 'chave-1' }] },
    prove(version, changes = {}, { key = privateKey, header = {} } = {}) {
      const content = `${encode({ alg: 'RS256', kid: 'chave-1', ...header })}.${encode({ ...claimsFor(version), ...changes })}`;
      return `${content}.${createSign('sha256').update(content).sign(key, 'base64url')}`;
    },
  };
};

export const startService = async (t, { live = '1.2.0', answer = () => 201 } = {}) => {
  const directory = await mkdtemp(join(tmpdir(), 'cozy-avisos-'));
  const versionFile = join(directory, 'VERSION');
  const publish = (version) => writeFile(versionFile, `${version}\n`);
  await publish(live);
  const pipeline = createPipeline();
  const pushes = [];
  const logs = [];
  const fetch = async (address, options) => {
    if (address.startsWith(ISSUER)) return Response.json(pipeline.jwks);
    pushes.push({ endpoint: address, ...options });
    return new Response(null, { status: answer(address, pushes.length) });
  };
  const open = async () => {
    const service = await createService({
      keys: createVapidKeys(), site: SITE, repository: REPOSITORY, directory, versionFile, fetch, pause: async () => {}, log: (line) => logs.push(line),
    });
    await new Promise((resolve) => service.listen(0, '127.0.0.1', resolve));
    const base = `http://127.0.0.1:${service.address().port}/api/avisos`;
    const send = (method, path, body, headers = {}) =>
      globalThis.fetch(`${base}${path}`, {
        method,
        headers: { 'content-type': 'application/json', ...headers },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    const close = () => new Promise((resolve) => service.close(resolve));
    return { base, send, close, subscribe: (value) => send('POST', '/inscricoes', value) };
  };
  const service = await open();
  t.after(async () => {
    await service.close();
    await rm(directory, { recursive: true });
  });
  const announce = (version, proof = pipeline.prove(version)) =>
    service.send('POST', '/versoes', undefined, { authorization: `Bearer ${proof}` });
  return { ...service, announce, publish, pipeline, pushes, logs, directory };
};
