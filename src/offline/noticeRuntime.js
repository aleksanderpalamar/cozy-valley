import { subscribeWith } from '../push/pushSubscription.js';
import { PageMessage, UPDATE_ANCHOR } from './messages.js';

const VERSION = /^\d+\.\d+\.\d+$/;
const TITLE = 'Cozy Valley — Nova atualização disponível!';
const ICON = 'icons/icon-192.png';
const TAG = 'atualizacao';

const readVersion = (data) => {
  try {
    const { version } = data.json();
    return VERSION.test(version) ? version : null;
  } catch {
    return null;
  }
};

const describeNews = (version) =>
  `${version === null ? 'Uma versão nova' : `A versão v${version}`} chegou ao vale. Abra o jogo para conhecer as novidades e atualizar quando desejar.`;

export const createNoticeRuntime = ({ registration, clients, api, scope }) => {
  const listWindows = async () => {
    const windows = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    return windows.filter(({ url }) => url.startsWith(scope));
  };

  return {
    async receive(data) {
      await registration.showNotification(TITLE, {
        body: describeNews(readVersion(data)),
        icon: new URL(ICON, scope).href,
        lang: 'pt-BR',
        tag: TAG,
      });
      (await listWindows()).forEach((page) => page.postMessage({ type: PageMessage.SEARCH }));
    },
    async open(notification) {
      notification.close();
      const [page] = await listWindows();
      if (page === undefined) {
        await clients.openWindow(new URL(UPDATE_ANCHOR, scope).href);
        return;
      }
      page.postMessage({ type: PageMessage.OPEN_UPDATE });
      await page.focus();
    },
    async renew({ oldSubscription = null, newSubscription = null }) {
      if (oldSubscription !== null) await api.unregister(oldSubscription);
      const key = await api.readKey();
      if (newSubscription === null && key === null) return;
      await api.register(newSubscription ?? (await subscribeWith(registration.pushManager, key)));
    },
  };
};
