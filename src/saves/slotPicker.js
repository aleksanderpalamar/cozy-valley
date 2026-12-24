import { LoadStatus } from './loadResult.js';
import { SaveChoice, describeUnreadable } from './saveMessages.js';
import { ERASE_FAILURE, describeErase, describeSlots } from './slotMessages.js';

export const createSlotPicker = ({ shelf, session, dialog }) => {
  const erase = async (slot) => {
    const isActive = slot.slotId === session.activeSlotId;
    if ((await dialog.ask(describeErase(slot, isActive))) !== SaveChoice.ERASE) return;
    if (!(await session.erase(slot.slotId))) await dialog.ask(ERASE_FAILURE);
  };

  const askSlot = async (purpose, slots) => {
    const answer = await dialog.askSlot(describeSlots(purpose, slots, session));
    const slot = slots.find(({ slotId }) => slotId === answer?.slotId) ?? null;
    return { choice: answer?.choice ?? SaveChoice.CLOSE, slot };
  };

  const attempt = async (purpose) => {
    const slots = await shelf.list();
    if (slots.some(({ status }) => status === LoadStatus.UNREADABLE)) {
      const choice = (await dialog.ask(describeUnreadable(session))) ?? SaveChoice.CLOSE;
      return { choice, slot: null };
    }
    return askSlot(purpose, slots);
  };

  return {
    async pick(purpose) {
      for (;;) {
        const answer = await attempt(purpose);
        if (answer.choice === SaveChoice.ERASE) await erase(answer.slot);
        else if (answer.choice !== SaveChoice.RETRY) return answer;
      }
    },
    async confirm(slot, describe) {
      if (slot.status === LoadStatus.EMPTY) return true;
      return (await dialog.ask(describe(slot))) === SaveChoice.REPLACE;
    },
  };
};
