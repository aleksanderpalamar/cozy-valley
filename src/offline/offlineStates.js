export const OfflineStatus = Object.freeze({
  PREPARING: 'preparing',
  READY: 'ready',
  INCOMPLETE: 'incomplete',
  UPDATE_READY: 'update-ready',
  UPDATE_BLOCKED: 'update-blocked',
  UPDATE_FAILED: 'update-failed',
  INSECURE: 'insecure',
});

export const SearchOutcome = Object.freeze({
  READY: 'ready',
  CURRENT: 'current',
  OFFLINE: 'offline',
  FAILED: 'failed',
});

export const UpdateOutcome = Object.freeze({
  NONE: 'none',
  APPLIED: 'applied',
  BLOCKED: 'blocked',
  FAILED: 'failed',
});

export const WorkerState = Object.freeze({ INSTALLING: 'installing', REDUNDANT: 'redundant' });
