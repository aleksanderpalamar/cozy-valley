import { createPrivateKey, generateKeyPairSync, sign } from 'node:crypto';
import { encodeJson, fromBase64Url, toBase64Url } from './encoding.js';

const LASTS_SECONDS = 12 * 60 * 60;
const UNCOMPRESSED = Buffer.from([4]);
const HEADER = encodeJson({ typ: 'JWT', alg: 'ES256' });

export const createVapidKeys = () => {
  const { privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  return privateKey.export({ format: 'jwk' });
};

export const createVapid = ({ keys, subject, now = Date.now }) => {
  const privateKey = createPrivateKey({ key: keys, format: 'jwk' });
  const publicKey = toBase64Url(
    Buffer.concat([UNCOMPRESSED, fromBase64Url(keys.x), fromBase64Url(keys.y)]),
  );

  return {
    publicKey,
    authorize(endpoint) {
      const claims = encodeJson({
        aud: new URL(endpoint).origin,
        exp: Math.floor(now() / 1000) + LASTS_SECONDS,
        sub: subject,
      });
      const content = `${HEADER}.${claims}`;
      const signature = sign('sha256', Buffer.from(content), {
        key: privateKey,
        dsaEncoding: 'ieee-p1363',
      });
      return `vapid t=${content}.${toBase64Url(signature)}, k=${publicKey}`;
    },
  };
};
