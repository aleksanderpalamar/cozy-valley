import { forecastRest, listRests } from '../domain/rest.js';
import { describeClock } from '../domain/time/clock.js';
import { createPanelSession } from '../hud/panelSession.js';

export const RestAction = Object.freeze({ REST: 'rest', STAY: 'stay' });

const HOUR = 60;

const nameRest = (minutes, time) => {
  if (minutes === null) return `Dormir até as ${time}`;
  return minutes < HOUR ? `Cochilar ${minutes} minutos` : `Descansar ${minutes / HOUR} hora`;
};

export const greetWaking = ({ minutes, wakesAt }, { name }) => {
  const { day, time } = describeClock(wakesAt);
  if (minutes === null) return `Bom dia, ${name}! É o dia ${day}, e ele é todo seu.`;
  return `Que descanso gostoso. São ${time}, e ainda há dia pela frente.`;
};

const describeChoice = (state, { minutes, wakesAt }) => {
  const { day, time } = describeClock(wakesAt);
  const { gained } = forecastRest(state, wakesAt);
  return {
    label: nameRest(minutes, time),
    detail: `acorda às ${time}, dia ${day} · +${gained} de energia`,
    action: { type: RestAction.REST, minutes, wakesAt },
  };
};

const describeRest = (state) => {
  const { day, time } = describeClock(state.clock);
  return {
    text: `São ${time} do dia ${day}, e sua energia está em ${Math.round(state.stamina)}. O travesseiro já está fofo.\nQuanto tempo você quer descansar? O vale segue no ritmo dele enquanto isso.`,
    options: [
      ...listRests(state.clock).map((choice) => describeChoice(state, choice)),
      { label: 'Ficar mais um pouco', action: { type: RestAction.STAY } },
    ],
  };
};

export const createRestSession = ({ store, render, onRest }) => {
  const dialog = createPanelSession({
    render,
    perform({ type, minutes, wakesAt }) {
      dialog.close();
      if (type === RestAction.REST) onRest({ minutes, wakesAt });
    },
  });

  const { isOpen, close, choose, confirm, navigate } = dialog;
  return { isOpen, close, choose, confirm, navigate, open: () => dialog.open(describeRest(store.state)) };
};
