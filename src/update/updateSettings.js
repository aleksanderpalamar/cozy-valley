import { PushChoice } from '../push/pushMessages.js';
import { UpdateChoice, describeSettings } from './updateMessages.js';

export const createUpdateSettings = ({ dialog, client, push, flow, installed }) => {
  const ask = (pushStatus) =>
    dialog.ask(describeSettings({ installed, hasUpdate: client.hasUpdate, pushStatus }));

  return async () => {
    let pushStatus = push.status;
    while (true) {
      switch (await ask(pushStatus)) {
        case UpdateChoice.SEARCH:
          await flow.open();
          break;
        case PushChoice.ENABLE:
          pushStatus = await push.enable();
          break;
        case PushChoice.DISABLE:
          pushStatus = await push.disable();
          break;
        default:
          return;
      }
    }
  };
};
