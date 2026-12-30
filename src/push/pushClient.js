import { createPreference } from '../controls/preference.js';
import { ensureSubscription } from './pushSubscription.js';
import { PushSupport } from './pushSupport.js';

const PREFERENCE_KEY = 'cozy-valley/update-notices';

export const NoticeWish = Object.freeze({ UNASKED: 'unasked', ON: 'on', OFF: 'off' });

export const PushStatus = Object.freeze({
  ON: 'on',
  OFF: 'off',
  DENIED: 'denied',
  FAILED: 'failed',
  NEEDS_INSTALL: 'needs-install',
  UNSUPPORTED: 'unsupported',
});

const Permission = Object.freeze({ GRANTED: 'granted', DENIED: 'denied' });

const SUPPORT_STATUSES = Object.freeze({
  [PushSupport.NEEDS_INSTALL]: PushStatus.NEEDS_INSTALL,
  [PushSupport.UNSUPPORTED]: PushStatus.UNSUPPORTED,
});

export const createPushClient = ({ page, support, api, openStorage }) => {
  const wish = createPreference(openStorage, {
    key: PREFERENCE_KEY,
    values: Object.values(NoticeWish),
    fallback: NoticeWish.UNASKED,
  });

  const readStatus = () => {
    if (support !== PushSupport.AVAILABLE) return SUPPORT_STATUSES[support];
    const { permission } = page.Notification;
    if (permission === Permission.DENIED) return PushStatus.DENIED;
    const isOn = permission === Permission.GRANTED && wish.read() === NoticeWish.ON;
    return isOn ? PushStatus.ON : PushStatus.OFF;
  };

  const findPushManager = async () => {
    const registration = await page.navigator.serviceWorker.getRegistration();
    return registration?.active ? registration.pushManager : null;
  };

  const connect = async () => {
    try {
      const [pushManager, key] = await Promise.all([findPushManager(), api.readKey()]);
      if (!pushManager || key === null) return false;
      return await api.register(await ensureSubscription(pushManager, key));
    } catch (error) {
      console.warn(error);
      return false;
    }
  };

  const disconnect = async () => {
    try {
      const subscription = await (await findPushManager())?.getSubscription();
      if (!subscription) return;
      await api.unregister(subscription);
      await subscription.unsubscribe();
    } catch (error) {
      console.warn(error);
    }
  };

  return {
    get status() {
      return readStatus();
    },
    get wasAsked() {
      return wish.read() !== NoticeWish.UNASKED;
    },
    isReachable: async () => (await findPushManager()) !== null && (await api.readKey()) !== null,
    decline: () => wish.write(NoticeWish.OFF),
    async enable() {
      if (support !== PushSupport.AVAILABLE) return readStatus();
      const permission = await page.Notification.requestPermission();
      if (permission !== Permission.GRANTED) {
        wish.write(NoticeWish.OFF);
        return readStatus();
      }
      if (!(await connect())) return PushStatus.FAILED;
      wish.write(NoticeWish.ON);
      return readStatus();
    },
    async disable() {
      wish.write(NoticeWish.OFF);
      await disconnect();
      return readStatus();
    },
    async sync() {
      if (readStatus() === PushStatus.ON) await connect();
    },
  };
};
