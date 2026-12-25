import { WorkerMessage } from './messages.js';

export const OfflineStatus = Object.freeze({
  PREPARING: 'preparing',
  READY: 'ready',
  INCOMPLETE: 'incomplete',
  UPDATE_READY: 'update-ready',
  UPDATE_BLOCKED: 'update-blocked',
  UPDATE_FAILED: 'update-failed',
  INSECURE: 'insecure',
});

const WorkerState = Object.freeze({ INSTALLING: 'installing', REDUNDANT: 'redundant' });

export const createOfflineClient = ({
  container,
  workerUrl,
  send,
  isPlaying,
  reload,
  onStatus,
}) => {
  let registration = null;
  let status = null;
  let isApplying = false;

  const setStatus = (nextStatus) => {
    if (nextStatus === status) return;
    status = nextStatus;
    onStatus(status);
  };

  const refresh = async () => {
    const { active, waiting } = registration;
    if (!active) return setStatus(OfflineStatus.PREPARING);
    if (waiting) return setStatus(OfflineStatus.UPDATE_READY);
    const { isReady } = await send(active, { type: WorkerMessage.CHECK });
    return setStatus(isReady ? OfflineStatus.READY : OfflineStatus.INCOMPLETE);
  };

  const follow = (worker) => {
    let lastState = worker.state;
    if (!registration.active) setStatus(OfflineStatus.PREPARING);
    worker.addEventListener('statechange', () => {
      const hasFailed =
        lastState === WorkerState.INSTALLING && worker.state === WorkerState.REDUNDANT;
      lastState = worker.state;
      if (!hasFailed) refresh();
      else setStatus(registration.active ? OfflineStatus.UPDATE_FAILED : OfflineStatus.INCOMPLETE);
    });
  };

  const adopt = (nextRegistration) => {
    if (nextRegistration === registration) return;
    registration = nextRegistration;
    registration.addEventListener('updatefound', () => follow(registration.installing));
    if (registration.installing) follow(registration.installing);
  };

  const lookForUpdate = async () => {
    try {
      await registration.update();
    } catch {
      await refresh();
    }
  };

  container.addEventListener('controllerchange', () => {
    if (!isApplying) return;
    isApplying = false;
    reload();
  });

  return {
    async connect() {
      try {
        adopt(await container.register(workerUrl, { updateViaCache: 'none' }));
      } catch (error) {
        console.warn(error);
        setStatus(OfflineStatus.INCOMPLETE);
        return;
      }
      await refresh();
      await lookForUpdate();
    },
    async applyUpdate() {
      if (isPlaying() || !registration?.waiting) return;
      isApplying = true;
      const { isApplied } = await send(registration.waiting, { type: WorkerMessage.APPLY });
      if (isApplied) return;
      isApplying = false;
      setStatus(OfflineStatus.UPDATE_BLOCKED);
    },
  };
};
