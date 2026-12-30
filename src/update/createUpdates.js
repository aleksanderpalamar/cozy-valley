import { isAppWindow } from '../install/appWindow.js';
import { createOffline } from '../offline/createOffline.js';
import { PageMessage, UPDATE_ANCHOR } from '../offline/messages.js';
import { OfflineStatus } from '../offline/offlineStates.js';
import { createNoticeApi } from '../push/noticeApi.js';
import { createPushClient } from '../push/pushClient.js';
import { createPushInvite } from '../push/pushInvite.js';
import { resolvePushSupport } from '../push/pushSupport.js';
import { createUpdateFlow } from './updateFlow.js';
import { createUpdateSettings } from './updateSettings.js';
import { createRestWatch } from './waitForRest.js';

const takeAnchor = ({ location, history }) => {
  if (location.hash !== UPDATE_ANCHOR) return false;
  history.replaceState(null, '', location.pathname + location.search);
  return true;
};

const followWorker = (container, actions) =>
  container.addEventListener('message', ({ data }) => actions[data?.type]?.());

export const createUpdates = ({ page, env, dialog, saves }) => {
  const { BASE_URL: baseUrl, PROD: isEnabled } = env;
  const installed = page.document.querySelector('#game-version').textContent;
  const { isPlaying, secure } = saves;
  const waitForRest = createRestWatch({ dialog, isPlaying });
  let wasOffered = false;

  const offer = async () => {
    if (wasOffered || isPlaying()) return;
    if (!(await waitForRest()) || wasOffered) return;
    wasOffered = true;
    await flow.open();
  };

  const offline = createOffline({
    page,
    baseUrl,
    isEnabled,
    isPlaying,
    onOpenUpdate: () => flow.open(),
    onStatus: (status) => status === OfflineStatus.UPDATE_READY && offer(),
  });
  if (!offline.isAvailable) return { isAvailable: false, connect: offline.connect };

  const flow = createUpdateFlow({ dialog, client: offline, secureGame: secure, installed });
  const push = createPushClient({
    page,
    support: resolvePushSupport(page),
    api: createNoticeApi({ baseUrl, fetch: (...request) => page.fetch(...request) }),
    openStorage: () => page.localStorage,
  });
  const invite = createPushInvite({ push, dialog, waitForRest });

  followWorker(page.navigator.serviceWorker, {
    [PageMessage.SEARCH]: offline.connect,
    [PageMessage.OPEN_UPDATE]: flow.open,
  });
  page.addEventListener('appinstalled', invite);

  return {
    isAvailable: true,
    openSettings: createUpdateSettings({ dialog, client: offline, push, flow, installed }),
    async connect() {
      if (takeAnchor(page)) {
        wasOffered = true;
        await flow.open();
      } else {
        await offline.connect();
        if (offline.hasUpdate) await offer();
      }
      await push.sync();
      if (isAppWindow(page) && !isPlaying()) await invite();
    },
  };
};
