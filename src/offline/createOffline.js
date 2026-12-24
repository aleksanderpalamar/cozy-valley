import { createOfflineNotice } from '../hud/offlineNotice.js';
import { askWorker } from './askWorker.js';
import { createOfflineClient } from './offlineClient.js';

const WORKER_FILE = 'sw.js';
const UNAVAILABLE = Object.freeze({ connect: async () => {} });

export const createOffline = ({ page, baseUrl, isEnabled, isPlaying }) => {
  const container = page.navigator.serviceWorker;
  if (!isEnabled || !container) return UNAVAILABLE;

  const notice = createOfflineNotice(page.document.querySelector('#offline'), {
    onUpdate: () => client.applyUpdate(),
  });
  const client = createOfflineClient({
    container,
    workerUrl: `${baseUrl}${WORKER_FILE}`,
    send: askWorker,
    isPlaying,
    reload: () => page.location.reload(),
    onStatus: notice.render,
  });
  page.addEventListener('online', client.connect);
  return client;
};
