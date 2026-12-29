import { resolveEncounter, seeClue } from '../domain/legends/folklore.js';
import { SignKind } from '../domain/legends/signs.js';
import { CLUES } from '../domain/lore/legends/clues.js';
import { ENCOUNTERS } from '../domain/lore/legends/encounters.js';
import { composeLine } from '../domain/protagonist/composeLine.js';
import { narratorVoice } from '../domain/protagonist/voice.js';
import { createPanelSession } from '../hud/panelSession.js';

const LegendAction = Object.freeze({ ANSWER: 'answer', READ_PAGE: 'read-page', CLOSE: 'close' });

const option = (label, type, details = {}) => ({ label, action: { type, ...details } });
const close = (label) => option(label, LegendAction.CLOSE);

const keepsakeOptions = (clueId) =>
  CLUES[clueId].isPage
    ? [option('Ler a folha', LegendAction.READ_PAGE, { clueId }), close('Guardar a folha')]
    : [option('Olhar de perto', LegendAction.READ_PAGE, { clueId }), close('Guardar com cuidado')];

const listAnswers = (encounterId) => {
  const answers = Object.entries(ENCOUNTERS[encounterId].answers).map(([answerId, { label }]) =>
    option(label, LegendAction.ANSWER, { encounterId, answerId }),
  );
  return { options: [...answers, close('Agora não')], selected: answers.length };
};

export const createLegendSession = ({ store, presenter }) => {
  const dialog = createPanelSession({
    render: presenter.renderPanel,
    perform: (action) => perform(action),
  });
  const show = ({ text, ...panel }) =>
    dialog.open({ ...panel, text: composeLine(text, narratorVoice(store.state.protagonist)) });

  const learn = (state, clueId) => {
    if (state === store.state) return;
    store.update(state);
    presenter.showClue(clueId);
  };

  const answer = ({ encounterId, answerId }) => {
    const { answers, clueId, label } = ENCOUNTERS[encounterId];
    show({
      label,
      text: answers[answerId].reply,
      options: keepsakeOptions(clueId),
    });
    learn(resolveEncounter(store.state, encounterId, answerId), clueId);
  };

  const readPage = (clueId) => {
    const { label, text } = CLUES[clueId];
    show({ label, text, options: keepsakeOptions(clueId).slice(-1) });
  };

  const perform = (action) => {
    switch (action.type) {
      case LegendAction.ANSWER:
        return answer(action);
      case LegendAction.READ_PAGE:
        return readPage(action.clueId);
      default:
        return dialog.close();
    }
  };

  const { isOpen, choose, confirm, navigate } = dialog;
  return {
    isOpen,
    close: dialog.close,
    choose,
    confirm,
    navigate,
    observe({ signKind, signId, label, text }) {
      if (signKind === SignKind.ENCOUNTER) return show({ label, text, ...listAnswers(signId) });
      show({ label, text, options: [close('Seguir caminho')] });
      if (signKind === SignKind.CLUE) learn(seeClue(store.state, signId), signId);
      return undefined;
    },
  };
};
