import { createOfflineNotice } from '../hud/offlineNotice.js';
import { askWorker } from './askWorker.js';
import { createOfflineClient } from './offlineClient.js';
import { OfflineStatus } from './offlineStates.js';
import { OfflineSupport, resolveOfflineSupport } from './offlineSupport.js';
import { watchForUpdates } from './watchForUpdates.js';

const WORKER_FILE = 'sw.js';
const UNAVAILABLE = Object.freeze({ isAvailable: false, connect: async () => {} });

export const createOffline = ({ page, baseUrl, isEnabled, isPlaying, onOpenUpdate, onStatus }) => {
  const container = page.navigator.serviceWorker;
  const support = resolveOfflineSupport({
    isEnabled,
    isSecureContext: page.isSecureContext,
    container,
  });
  if (support === OfflineSupport.OFF) return UNAVAILABLE;

  const notice = createOfflineNotice(page.document.querySelector('#offline'), {
    onUpdate: onOpenUpdate,
  });
  if (support === OfflineSupport.INSECURE) {
    notice.render(OfflineStatus.INSECURE);
    return UNAVAILABLE;
  }
  const client = createOfflineClient({
    container,
    workerUrl: `${baseUrl}${WORKER_FILE}`,
    send: askWorker,
    isPlaying,
    reload: () => page.location.reload(),
    onStatus(status) {
      notice.render(status);
      onStatus(status);
    },
  });
  watchForUpdates(page, client.connect);
  return Object.assign(client, { isAvailable: true });
};
