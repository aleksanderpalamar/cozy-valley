import { createServer } from 'node:http';
import { createAnnouncer } from './announcer.js';
import { createHandler } from './createHandler.js';
import { createPipelineIdentity } from './pipelineIdentity.js';
import { createPushSender } from './pushSender.js';
import { createRateLimit } from './rateLimit.js';
import { createSubscriptionStore } from './subscriptionStore.js';
import { createVapid } from './vapid.js';

const REQUEST_LIMIT = Object.freeze({ limit: 600, windowMs: 60_000 });
const RECEIVE_TIMEOUT_MS = 10_000;
const FAILURE = Object.freeze({ status: 500, content: { erro: 'Erro no serviço.' } });

const respond = (response, { status, content }) => {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    connection: 'close',
  });
  response.end(content === null ? undefined : JSON.stringify(content));
};

export const createService = async ({
  keys,
  site,
  repository,
  directory,
  versionFile,
  fetch = globalThis.fetch,
  pause,
  log = console.log,
}) => {
  const vapid = createVapid({ keys, subject: site });
  const store = await createSubscriptionStore({ directory });
  const handle = createHandler({
    publicKey: vapid.publicKey,
    store,
    announce: createAnnouncer({
      store,
      send: createPushSender({ vapid, fetch, pause }),
      directory,
      versionFile,
    }),
    identify: createPipelineIdentity({ site, repository, fetch }),
    isAllowed: createRateLimit(REQUEST_LIMIT),
    log,
  });

  const server = createServer(async (request, response) => {
    try {
      respond(response, await handle(request));
    } catch (error) {
      log(`Falha: ${error.code ?? error.name}`);
      respond(response, FAILURE);
    }
  });
  server.requestTimeout = RECEIVE_TIMEOUT_MS;
  return server;
};
