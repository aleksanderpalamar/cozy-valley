import { createCipheriv, createECDH, hkdfSync, randomBytes } from 'node:crypto';
import { fromBase64Url } from './encoding.js';

const CURVE = 'prime256v1';
const SALT_BYTES = 16;
const KEY_BYTES = 16;
const NONCE_BYTES = 12;
const SECRET_BYTES = 32;
const RECORD_SIZE = 4096;
const LAST_RECORD = Buffer.from([2]);

const derive = (secret, salt, info, length) =>
  Buffer.from(hkdfSync('sha256', secret, salt, info, length));

const describeHeader = (salt, publicKey) => {
  const sizes = Buffer.alloc(5);
  sizes.writeUInt32BE(RECORD_SIZE, 0);
  sizes.writeUInt8(publicKey.length, 4);
  return Buffer.concat([salt, sizes, publicKey]);
};

export const encryptMessage = (text, { p256dh, auth }) => {
  const receiverKey = fromBase64Url(p256dh);
  const sender = createECDH(CURVE);
  const senderKey = sender.generateKeys();
  const shared = sender.computeSecret(receiverKey);
  const salt = randomBytes(SALT_BYTES);

  const keyInfo = Buffer.concat([Buffer.from('WebPush: info\0'), receiverKey, senderKey]);
  const secret = derive(shared, fromBase64Url(auth), keyInfo, SECRET_BYTES);
  const key = derive(secret, salt, 'Content-Encoding: aes128gcm\0', KEY_BYTES);
  const nonce = derive(secret, salt, 'Content-Encoding: nonce\0', NONCE_BYTES);

  const cipher = createCipheriv('aes-128-gcm', key, nonce);
  return Buffer.concat([
    describeHeader(salt, senderKey),
    cipher.update(Buffer.concat([Buffer.from(text), LAST_RECORD])),
    cipher.final(),
    cipher.getAuthTag(),
  ]);
};
