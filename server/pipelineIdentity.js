import { createPublicKey, verify } from 'node:crypto';
import { decodeJson, fromBase64Url } from './encoding.js';
import { readVersion } from './versions.js';

const ISSUER = 'https://token.actions.githubusercontent.com';
const KEYS_URL = `${ISSUER}/.well-known/jwks`;
const WORKFLOW = '.github/workflows/release.yml';
const TAG = 'refs/tags/v';
const EVENT = 'push';
const LEEWAY_SECONDS = 60;
const REFRESH_MS = 60_000;
const TIMEOUT_MS = 10_000;
const MAX_LENGTH = 8_192;

const createKeyring = ({ fetch, now }) => {
  let keys = [];
  let checkedAt = -Infinity;

  const refresh = async () => {
    if (now() - checkedAt < REFRESH_MS) return;
    checkedAt = now();
    const response = await fetch(KEYS_URL, {
      redirect: 'error',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.ok) keys = (await response.json()).keys;
  };

  return async (keyId) => {
    const find = () => keys.find(({ kid, kty }) => kid === keyId && kty === 'RSA') ?? null;
    if (find() === null) await refresh();
    return find();
  };
};

const isCurrent = ({ exp, nbf }, seconds) =>
  Number.isFinite(exp) &&
  Number.isFinite(nbf) &&
  exp > seconds - LEEWAY_SECONDS &&
  nbf < seconds + LEEWAY_SECONDS;

export const createPipelineIdentity = ({
  site,
  repository,
  fetch = globalThis.fetch,
  now = Date.now,
}) => {
  const findKey = createKeyring({ fetch, now });

  const isRelease = (claims) =>
    claims.iss === ISSUER &&
    claims.aud === site &&
    claims.repository === repository &&
    claims.event_name === EVENT &&
    claims.ref?.startsWith(TAG) &&
    claims.workflow_ref === `${repository}/${WORKFLOW}@${claims.ref}` &&
    isCurrent(claims, now() / 1000);

  const isSigned = async ([header, payload, signature]) => {
    const { alg, kid } = decodeJson(header) ?? {};
    if (alg !== 'RS256' || typeof kid !== 'string') return false;
    const jwk = await findKey(kid);
    if (jwk === null) return false;
    const key = createPublicKey({ key: jwk, format: 'jwk' });
    return verify('sha256', Buffer.from(`${header}.${payload}`), key, fromBase64Url(signature));
  };

  return async (proof) => {
    if (typeof proof !== 'string' || proof.length > MAX_LENGTH) return null;
    const parts = proof.split('.');
    if (parts.length !== 3) return null;
    const claims = decodeJson(parts[1]);
    if (claims === null || typeof claims !== 'object' || !isRelease(claims)) return null;
    try {
      return (await isSigned(parts)) ? readVersion(claims.ref.slice(TAG.length)) : null;
    } catch {
      return null;
    }
  };
};
