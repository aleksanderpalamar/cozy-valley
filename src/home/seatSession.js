import { createPanelSession } from '../hud/panelSession.js';
import { describeSitting } from './seatTexts.js';

export const SeatAction = Object.freeze({ LINGER: 'linger', RISE: 'rise' });

const OPTIONS = Object.freeze([
  Object.freeze({ label: 'Ficar mais um pouco', action: Object.freeze({ type: SeatAction.LINGER }) }),
  Object.freeze({ label: 'Levantar', action: Object.freeze({ type: SeatAction.RISE }) }),
]);

export const createSeatSession = ({ store, render }) => {
  const show = (kind, count) =>
    dialog.open({
      kind,
      count,
      text: describeSitting(kind, store.state.clock, count),
      options: OPTIONS,
    });

  const dialog = createPanelSession({
    render,
    perform({ type }) {
      if (type === SeatAction.RISE) dialog.close();
      else show(dialog.panel.kind, dialog.panel.count + 1);
    },
  });

  const { isOpen, close, choose, confirm, navigate } = dialog;
  return { isOpen, close, choose, confirm, navigate, open: ({ furnitureKind }) => show(furnitureKind, 0) };
};
