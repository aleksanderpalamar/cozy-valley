import { describeClock } from '../domain/time/clock.js';
import { findNextMorning } from '../domain/time/passTime.js';
import { createPanelSession } from '../hud/panelSession.js';

export const RestAction = Object.freeze({ SLEEP: 'sleep', STAY: 'stay' });

export const greetMorning = (clock) =>
  `Bom dia! É o dia ${describeClock(clock).day}, e ele é todo seu.`;

const describeRest = ({ clock }) => {
  const morning = describeClock(findNextMorning(clock));
  return {
    text: `São ${describeClock(clock).time}. O travesseiro já está fofo.\nSe você dormir agora, acorda às ${morning.time} do dia ${morning.day}. O vale segue no ritmo dele enquanto isso.`,
    options: [
      { label: `Dormir até as ${morning.time}`, action: { type: RestAction.SLEEP } },
      { label: 'Ficar mais um pouco', action: { type: RestAction.STAY } },
    ],
  };
};

export const createRestSession = ({ store, render, onSleep }) => {
  const dialog = createPanelSession({
    render,
    perform({ type }) {
      dialog.close();
      if (type === RestAction.SLEEP) onSleep();
    },
  });

  const { isOpen, close, choose, confirm, navigate } = dialog;
  return { isOpen, close, choose, confirm, navigate, open: () => dialog.open(describeRest(store.state)) };
};
