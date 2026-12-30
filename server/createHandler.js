import { Announcement } from './announcer.js';
import { readBody } from './readBody.js';
import { isPushEndpoint, readSubscription } from './subscriptionCheck.js';
import { StoreOutcome } from './subscriptionStore.js';

const BASE = '/api/avisos';
const BEARER = 'Bearer ';

const ANNOUNCEMENT_CODES = Object.freeze({
  [Announcement.DONE]: 200,
  [Announcement.REPEATED]: 200,
  [Announcement.PARTIAL]: 502,
  [Announcement.NOT_LIVE]: 409,
});

const reply = (status, content = null) => ({ status, content });

const INVALID = reply(400, { erro: 'Pedido inválido.' });
const BUSY = reply(429, { erro: 'Muitos pedidos. Tente mais tarde.' });
const FORBIDDEN = reply(403, { erro: 'Sem permissão.' });
const FULL = reply(503, { erro: 'Não há espaço para novas inscrições.' });

const proofOf = ({ headers: { authorization = '' } }) =>
  authorization.startsWith(BEARER) ? authorization.slice(BEARER.length) : null;

export const createHandler = ({ publicKey, store, announce, identify, isAllowed, log }) => {
  const subscribe = async (request) => {
    const subscription = readSubscription(await readBody(request));
    if (subscription === null) return INVALID;
    const outcome = await store.save(subscription);
    return outcome === StoreOutcome.FULL ? FULL : reply(204);
  };

  const unsubscribe = async (request) => {
    const body = await readBody(request);
    if (!isPushEndpoint(body?.endpoint)) return INVALID;
    await store.remove(body.endpoint);
    return reply(204);
  };

  const announceVersion = async (request) => {
    const version = await identify(proofOf(request));
    if (version === null) return FORBIDDEN;
    const summary = { versao: version, ...(await announce(version)) };
    log(JSON.stringify(summary));
    return reply(ANNOUNCEMENT_CODES[summary.result], summary);
  };

  const ROUTES = Object.freeze({
    [`GET ${BASE}/chave`]: async () => reply(200, { chave: publicKey }),
    [`POST ${BASE}/inscricoes`]: subscribe,
    [`DELETE ${BASE}/inscricoes`]: unsubscribe,
    [`POST ${BASE}/versoes`]: announceVersion,
  });

  return async (request) => {
    const route = ROUTES[`${request.method} ${request.url}`];
    if (route === undefined) return reply(404, { erro: 'Endereço desconhecido.' });
    return isAllowed() ? route(request) : BUSY;
  };
};
