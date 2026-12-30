import { InstallGuide, resolveInstallGuide } from '../install/installGuide.js';

export const PushSupport = Object.freeze({
  AVAILABLE: 'available',
  NEEDS_INSTALL: 'needs-install',
  UNSUPPORTED: 'unsupported',
});

export const resolvePushSupport = (page) => {
  const hasPush = 'PushManager' in page && 'Notification' in page && page.navigator.serviceWorker;
  if (hasPush) return PushSupport.AVAILABLE;
  const isApplePhone = resolveInstallGuide(page.navigator) === InstallGuide.IOS;
  const isInstalled = page.navigator.standalone === true;
  return isApplePhone && !isInstalled ? PushSupport.NEEDS_INSTALL : PushSupport.UNSUPPORTED;
};
