export const OfflineSupport = Object.freeze({
  AVAILABLE: 'available',
  INSECURE: 'insecure',
  OFF: 'off',
});

export const resolveOfflineSupport = ({ isEnabled, isSecureContext, container }) => {
  if (!isEnabled) return OfflineSupport.OFF;
  if (!isSecureContext) return OfflineSupport.INSECURE;
  return container ? OfflineSupport.AVAILABLE : OfflineSupport.OFF;
};
