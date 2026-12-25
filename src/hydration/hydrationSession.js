import { describeWaterScene } from '../domain/lore/waterScenes.js';
import { composeLine } from '../domain/protagonist/composeLine.js';
import { narratorVoice } from '../domain/protagonist/voice.js';
import { drinkFrom, fillContainer } from '../domain/waterActions.js';
import { describeDrink, describeFill } from '../eating/describeMeal.js';
import { FAILURE_MESSAGES } from '../failureMessages.js';
import { createPanelSession } from '../hud/panelSession.js';

export const WaterAction = Object.freeze({ DRINK: 'drink', FILL: 'fill', CLOSE: 'close' });

const option = (label, type) => ({ label, action: { type } });

const OPTIONS = Object.freeze([
  option('Beber água', WaterAction.DRINK),
  option('Coletar água', WaterAction.FILL),
  option('Seguir caminho', WaterAction.CLOSE),
]);

export const createHydrationSession = ({ store, presenter }) => {
  const dialog = createPanelSession({
    render: presenter.renderPanel,
    perform: ({ type }) => perform(type),
  });

  const settle = (result, selected, describe, celebrate) => {
    if (!result.ok) {
      const text = FAILURE_MESSAGES[result.reason];
      return dialog.open({ ...dialog.panel, text, selected, isError: true });
    }
    store.update(result.state);
    dialog.close();
    celebrate(result);
    return presenter.announce(describe(result));
  };

  const perform = (type) => {
    switch (type) {
      case WaterAction.DRINK:
        return settle(
          drinkFrom(store.state, dialog.panel.sourceId),
          0,
          describeDrink,
          presenter.showDrink,
        );
      case WaterAction.FILL:
        return settle(fillContainer(store.state), 1, describeFill, presenter.showFill);
      default:
        return dialog.close();
    }
  };

  const { isOpen, close, choose, confirm, navigate } = dialog;
  return {
    isOpen,
    close,
    choose,
    confirm,
    navigate,
    open: ({ sourceId }) =>
      dialog.open({
        sourceId,
        text: composeLine(
          describeWaterScene(sourceId, store.state.clock),
          narratorVoice(store.state.protagonist),
        ),
        options: OPTIONS,
      }),
  };
};
