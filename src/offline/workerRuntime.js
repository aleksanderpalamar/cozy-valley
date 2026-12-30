import { WorkerMessage } from './messages.js';
import { createOfflinePage } from './offlinePage.js';

const SHELL_ALIAS = 'index.html';
const NAVIGATION = 'navigate';

const withoutQuery = (address) => {
  const url = new URL(address);
  url.search = '';
  url.hash = '';
  return url.href;
};

export const createWorkerRuntime = ({ precache, release, scope, fetch, clients, skipWaiting }) => {
  const shellUrl = new URL(scope).href;
  const shellAliases = [shellUrl, new URL(SHELL_ALIAS, scope).href];

  const check = async () => ({ isReady: (await precache.isComplete()) || (await precache.install()) });

  const apply = async () => {
    const windows = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    const isAlone = windows.filter(({ url }) => url.startsWith(shellUrl)).length <= 1;
    if (isAlone) await skipWaiting();
    return { isApplied: isAlone };
  };

  return {
    async install() {
      if (!(await precache.install())) throw new Error('O cache desta versão não foi concluído.');
    },
    async activate() {
      await precache.removeObsolete();
      await clients.claim();
    },
    resolve({ url, method, mode }) {
      if (method !== 'GET') return null;
      const target = withoutQuery(url);
      if (mode === NAVIGATION && shellAliases.includes(target)) return shellUrl;
      return precache.urls.includes(target) ? target : null;
    },
    async respond(target, request) {
      const stored = await precache.match(target);
      if (stored) return stored;
      try {
        return await fetch(request);
      } catch {
        return request.mode === NAVIGATION ? createOfflinePage() : Response.error();
      }
    },
    async receive(message) {
      switch (message?.type) {
        case WorkerMessage.CHECK:
          return check();
        case WorkerMessage.APPLY:
          return apply();
        case WorkerMessage.DESCRIBE:
          return release;
        default:
          return null;
      }
    },
  };
};
