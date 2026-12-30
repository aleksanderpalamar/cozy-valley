import { SeaAct } from '../domain/sea/crossings.js';
import { createPanelSession } from '../hud/panelSession.js';

const QUESTION = 'O que você quer fazer?';
const CLOSE = Object.freeze({ label: 'Fechar', action: null });
const SPEAKERS = Object.freeze({
  pier: Object.freeze({ name: 'Píer', role: 'Praia da Maré Mansa' }),
  boat: Object.freeze({ name: 'Volta-Já', role: 'Mar da Maré Mansa' }),
  water: Object.freeze({ name: 'Na água', role: 'Mar da Maré Mansa' }),
});
const LABELS = Object.freeze({
  [SeaAct.FISH]: 'Pescar',
  [SeaAct.SWIM]: 'Nadar',
  [SeaAct.DIVE]: 'Mergulhar',
});
const BOARDING = Object.freeze({
  [SeaAct.EMBARK]: Object.freeze({ pier: 'Embarcar no Volta-Já', water: 'Subir no bote' }),
  [SeaAct.LAND]: Object.freeze({ boat: 'Desembarcar no píer', water: 'Subir no píer' }),
});

const placeOf = (choices) => {
  if (choices.includes(SeaAct.SWIM)) return 'pier';
  return choices.includes(SeaAct.FISH) ? 'boat' : 'water';
};

export const describeSeaMenu = ({ choices }) => {
  const place = placeOf(choices);
  const options = choices.map((act) => ({ label: LABELS[act] ?? BOARDING[act][place], action: act }));
  return { speaker: SPEAKERS[place], text: QUESTION, options: [...options, CLOSE] };
};

export const createSeaMenu = ({ render, onChoose }) => {
  const session = createPanelSession({
    render,
    perform(act) {
      session.close();
      if (act !== null) onChoose(act);
    },
  });
  return { session, open: (crossing) => session.open(describeSeaMenu(crossing)) };
};
