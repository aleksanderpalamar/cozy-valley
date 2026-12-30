import { PUSH_INVITE, PushChoice, describeRefusal } from './pushMessages.js';
import { PushStatus } from './pushClient.js';

export const createPushInvite = ({ push, dialog, waitForRest }) => {
  let isInviting = false;

  const isOpenToInvite = () => push.status === PushStatus.OFF && !push.wasAsked;

  const invite = async () => {
    if (!isOpenToInvite() || !(await push.isReachable())) return;
    if (!(await waitForRest()) || !isOpenToInvite()) return;
    const choice = await dialog.ask(PUSH_INVITE);
    if (choice !== PushChoice.ENABLE) return push.decline();
    const status = await push.enable();
    return status === PushStatus.ON ? null : dialog.ask(describeRefusal(status));
  };

  return async () => {
    if (isInviting) return;
    isInviting = true;
    try {
      await invite();
    } finally {
      isInviting = false;
    }
  };
};
