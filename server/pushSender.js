import { encryptMessage } from './encryptMessage.js';

const TIME_TO_LIVE = 7 * 24 * 60 * 60;
const TIMEOUT_MS = 10_000;
const ATTEMPTS = 3;
const FIRST_WAIT_MS = 1_000;
const GONE = Object.freeze([404, 410]);
const BUSY = 429;
const SERVER_ERROR = 500;

export const Delivery = Object.freeze({ SENT: 'sent', GONE: 'gone', REFUSED: 'refused', FAILED: 'failed' });

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const isWorthRetrying = (status) => status === null || status === BUSY || status >= SERVER_ERROR;

export const createPushSender = ({ vapid, fetch = globalThis.fetch, pause = wait }) => {
  const post = async ({ endpoint, keys }, text) => {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: {
          authorization: vapid.authorize(endpoint),
          'content-encoding': 'aes128gcm',
          'content-type': 'application/octet-stream',
          ttl: String(TIME_TO_LIVE),
          urgency: 'normal',
          topic: 'atualizacao',
        },
        body: encryptMessage(text, keys),
      });
      await response.body?.cancel();
      return response.status;
    } catch {
      return null;
    }
  };

  return async (subscription, message) => {
    const text = JSON.stringify(message);
    for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
      if (attempt > 0) await pause(FIRST_WAIT_MS * 2 ** (attempt - 1));
      const status = await post(subscription, text);
      if (GONE.includes(status)) return Delivery.GONE;
      if (!isWorthRetrying(status)) {
        return status >= 200 && status < 300 ? Delivery.SENT : Delivery.REFUSED;
      }
    }
    return Delivery.FAILED;
  };
};
