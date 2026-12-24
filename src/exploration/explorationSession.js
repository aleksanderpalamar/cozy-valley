import { advanceGathered, gather, inspectPoint, visitRegion } from '../domain/exploration.js';
import { POINTS, PointId } from '../domain/points.js';
import { createPanelSession } from '../hud/panelSession.js';
import { NotebookAction, closeOption, listNotes, readNote } from './notebook.js';

export const createExplorationSession = ({ store, presenter }) => {
  const dialog = createPanelSession({
    render: presenter.renderPanel,
    perform: (action) => perform(action),
  });

  const inspect = (pointId) => {
    const result = inspectPoint(store.state, pointId);
    if (!result.ok) {
      presenter.showFailure(result.reason);
      return;
    }
    const { text, newFacts, itemId } = result;
    store.update(result.state);
    const content = POINTS[pointId].isNotebook
      ? listNotes(text, store.state)
      : { text, options: [closeOption()] };
    dialog.open({ pointId, ...content });
    if (newFacts.length > 0 || itemId) presenter.showFind({ newFacts, itemId });
  };

  const perform = ({ type, factId }) => {
    switch (type) {
      case NotebookAction.READ_FACT:
        return dialog.open({ pointId: PointId.HOME_NOTEBOOK, ...readNote(factId) });
      case NotebookAction.BROWSE:
        return inspect(PointId.HOME_NOTEBOOK);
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
    inspect,
    gather(spot) {
      const result = gather(store.state, spot);
      if (!result.ok) {
        presenter.showFailure(result.reason);
        return;
      }
      store.update(result.state);
      presenter.showGathered(spot.itemId, spot);
    },
    arrive(regionId) {
      const state = visitRegion(store.state, regionId);
      if (state === store.state) return false;
      store.update(state);
      return true;
    },
    advance(elapsedMs) {
      const { exploration } = store.state;
      const advanced = advanceGathered(exploration, elapsedMs);
      if (advanced !== exploration) store.update({ exploration: advanced });
    },
  };
};
