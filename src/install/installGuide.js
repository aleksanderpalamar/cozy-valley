export const InstallGuide = Object.freeze({
  IOS: 'ios',
  MAC_SAFARI: 'mac-safari',
  ANDROID_FIREFOX: 'android-firefox',
});

const IOS_DEVICE = /iPhone|iPad|iPod/;
const MAC = /Macintosh/;
const SAFARI = /Version\/[\d.]+ .*Safari\//;
const ANDROID_FIREFOX = /Android.*Firefox\//;

export const resolveInstallGuide = ({ userAgent, maxTouchPoints }) => {
  const isMac = MAC.test(userAgent);
  const isDisguisedIpad = isMac && maxTouchPoints > 1;
  if (IOS_DEVICE.test(userAgent) || isDisguisedIpad) return InstallGuide.IOS;
  if (isMac && SAFARI.test(userAgent)) return InstallGuide.MAC_SAFARI;
  if (ANDROID_FIREFOX.test(userAgent)) return InstallGuide.ANDROID_FIREFOX;
  return null;
};
