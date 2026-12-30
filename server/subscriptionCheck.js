import { ECDH } from 'node:crypto';
import { fromBase64Url } from './encoding.js';

const MAX_ENDPOINT = 1024;
const AUTH_BYTES = 16;
const POINT_BYTES = 65;
const BASE64_URL = /^[A-Za-z0-9_-]+$/;
const PUSH_HOSTS = Object.freeze([
  /^fcm\.googleapis\.com$/,
  /^updates\.push\.services\.mozilla\.com$/,
  /^([a-z0-9-]+\.)*push\.apple\.com$/,
  /^([a-z0-9-]+\.)*notify\.windows\.com$/,
]);

const readBytes = (text, length) => {
  if (typeof text !== 'string' || text.length > 2 * length || !BASE64_URL.test(text)) return null;
  const bytes = fromBase64Url(text);
  return bytes.length === length ? bytes : null;
};

const isPoint = (text) => {
  const bytes = readBytes(text, POINT_BYTES);
  if (bytes === null) return false;
  try {
    ECDH.convertKey(bytes, 'prime256v1');
    return true;
  } catch {
    return false;
  }
};

export const isPushEndpoint = (endpoint) => {
  if (typeof endpoint !== 'string' || endpoint.length > MAX_ENDPOINT) return false;
  if (!URL.canParse(endpoint)) return false;
  const { protocol, hostname, port, username, password } = new URL(endpoint);
  return (
    protocol === 'https:' &&
    port === '' &&
    username === '' &&
    password === '' &&
    PUSH_HOSTS.some((host) => host.test(hostname))
  );
};

export const readSubscription = (value) => {
  const { endpoint, keys } = value ?? {};
  if (!isPushEndpoint(endpoint)) return null;
  if (!isPoint(keys?.p256dh) || readBytes(keys?.auth, AUTH_BYTES) === null) return null;
  return { endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth } };
};
