import { isStarted, isNoted, noteEvidence } from '../domain/inquiry/inquiry.js';
import { SignKind } from '../domain/legends/signKinds.js';
import { EVIDENCE } from '../domain/lore/inquiries/evidence.js';
import { createPanelSession } from '../hud/panelSession.js';

const CLOSE = Object.freeze({ label: 'Seguir caminho', action: Object.freeze({ type: 'close' }) });

export const createInquirySession = ({ store, presenter }) => {
  const dialog = createPanelSession({
    render: presenter.renderPanel,
    perform: () => dialog.close(),
  });

  const note = (evidenceId) => {
    if (isNoted(store.state, evidenceId)) return;
    const isFirst = !isStarted(store.state, EVIDENCE[evidenceId].caseId);
    store.update(noteEvidence(store.state, evidenceId));
    presenter.showEvidence(evidenceId, { isFirst });
  };

  const { isOpen, close, choose, confirm, navigate } = dialog;
  return {
    isOpen,
    close,
    choose,
    confirm,
    navigate,
    observe({ signKind, signId, label, text }) {
      dialog.open({ label, text, options: [CLOSE] });
      if (signKind === SignKind.EVIDENCE) note(signId);
    },
  };
};
