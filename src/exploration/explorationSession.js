import { ringBell } from '../domain/bell.js';
import { gather, inspectPoint, visitRegion } from '../domain/exploration.js';
import { CHOICES } from '../domain/lore/choices.js';
import { MomentId } from '../domain/lore/storyIds.js';
import { composeLine } from '../domain/protagonist/composeLine.js';
import { narratorVoice } from '../domain/protagonist/voice.js';
import { POINTS, PointId } from '../domain/points.js';
import { isDecided, keepMoment, makeChoice } from '../domain/story.js';
import { createPanelSession } from '../hud/panelSession.js';
import { createRepairDesk } from '../lighthouse/repairDesk.js';
import { describeWork } from '../lighthouse/repairTalk.js';
import { describeBell, describeFirstToll, describeHanging, describeToll, isLastEcho } from './bellTalk.js';
import { offerLeaves, readLeaf } from './ledgerReading.js';
import {
  NotebookAction,
  listNotes,
  readAcquaintances,
  readBonds,
  readLegend,
  readLoosePages,
  readMoments,
  readNeighbor,
  readNote,
  readTimeline,
  readToday,
} from './notebook.js';
import { describeNoticeBoard } from './noticeBoard.js';
import { PointAction, closeOption, listAnswers, listPauses } from './pointOptions.js';

export const createExplorationSession = ({ store, presenter }) => {
  let pause = null;
  const dialog = createPanelSession({
    render: presenter.renderPanel,
    perform: (action) => perform(action),
  });
  const open = ({ text, ...page }) =>
    dialog.open({ ...page, text: composeLine(text, narratorVoice(store.state.protagonist)) });
  const showPage = (page) => open({ pointId: PointId.HOME_NOTEBOOK, ...page });

  const repairs = createRepairDesk({ store, open, presenter });

  const describePoint = (pointId, { text, choiceId }) => {
    const { isNotebook, isForecast, isBell, lingering, leaves, repairId } = POINTS[pointId];
    if (isNotebook) return listNotes(text, store.state);
    if (isBell) return describeBell(text, store.state);
    if (repairId) return describeWork(text, store.state, POINTS[pointId]);
    if (leaves) return offerLeaves(text, pointId);
    if (isForecast) {
      return { text: `${describeNoticeBoard(store.state)} ${text}`, options: [closeOption()] };
    }
    if (lingering) return { text, options: listPauses(pointId) };
    if (choiceId !== null && !isDecided(store.state, choiceId)) {
      return { text, ...listAnswers(choiceId) };
    }
    return { text, options: [closeOption()] };
  };

  const remember = (momentId) => {
    if (momentId === null) return;
    const state = keepMoment(store.state, momentId);
    if (state === store.state) return;
    store.update(state);
    presenter.showMoment(momentId);
  };

  const inspect = (pointId) => {
    const result = inspectPoint(store.state, pointId);
    if (!result.ok) {
      presenter.showFailure(result.reason);
      return null;
    }
    const { newFacts, itemId } = result;
    store.update(result.state);
    open({ pointId, ...describePoint(pointId, result) });
    if (newFacts.length > 0 || itemId) presenter.showFind({ newFacts, itemId });
    remember(result.momentId);
    return result;
  };

  const linger = (pointId) => {
    const previous = pause?.pointId === pointId ? pause : { count: 0 };
    const { text } = inspect(pointId);
    const isNewScene = previous.text !== undefined && previous.text !== text;
    const { lingering } = POINTS[pointId];
    pause = { pointId, text, count: previous.count + 1 };
    if (isNewScene) return;
    open({
      pointId,
      text: lingering[previous.count % lingering.length],
      options: listPauses(pointId),
    });
  };

  const answer = ({ choiceId, answerId }) => {
    const { pointId } = dialog.panel;
    store.update(makeChoice(store.state, choiceId, answerId));
    open({
      pointId,
      text: CHOICES[choiceId].answers[answerId].reply,
      options: [closeOption()],
    });
  };

  const showBell = (page) => open({ pointId: PointId.RUINS_BELL, ...page });

  const ring = () => {
    const result = ringBell(store.state);
    if (!result.ok) {
      presenter.showFailure(result.reason);
      return;
    }
    const { isFirst, state } = result;
    const isNewMoment = state.story.moments !== store.state.story.moments;
    store.update(state);
    showBell(isFirst ? describeFirstToll() : describeToll(state));
    presenter.ringBell({ isFirst });
    if (isNewMoment && !isFirst) presenter.showMoment(MomentId.FIRST_TOLL);
  };

  const listen = (page) => {
    showBell(describeFirstToll(page));
    if (isLastEcho(page)) presenter.showMoment(MomentId.FIRST_TOLL);
  };

  const perform = (action) => {
    switch (action.type) {
      case NotebookAction.READ_FACT:
        return showPage(readNote(action.factId));
      case NotebookAction.READ_NEIGHBOR:
        return showPage(readNeighbor(store.state, action));
      case NotebookAction.READ_BONDS:
        return showPage(readBonds(store.state, action));
      case NotebookAction.READ_ACQUAINTANCES:
        return showPage(readAcquaintances(store.state, action));
      case NotebookAction.READ_LEGEND:
        return showPage(readLegend(store.state, action));
      case NotebookAction.READ_LOOSE_PAGES:
        return showPage(readLoosePages(store.state, action));
      case NotebookAction.READ_MOMENTS:
        return showPage(readMoments(store.state, action));
      case NotebookAction.READ_TIMELINE:
        return showPage(readTimeline(store.state, action));
      case NotebookAction.READ_TODAY:
        return showPage(readToday(store.state));
      case NotebookAction.BROWSE:
        return inspect(PointId.HOME_NOTEBOOK);
      case PointAction.STAY:
        return linger(action.pointId);
      case PointAction.LEAF:
        return open(readLeaf(store.state, action));
      case PointAction.HANG_CLAPPER:
        return showBell(describeHanging());
      case PointAction.RING:
        return ring();
      case PointAction.LISTEN:
        return listen(action.page);
      case PointAction.MEND:
      case PointAction.KINDLE:
      case PointAction.WATCH:
        return repairs.perform(action, dialog.panel.pointId);
      case PointAction.ANSWER:
        return answer(action);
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
      presenter.showGathered(result.itemId, spot);
    },
    arrive(regionId) {
      const state = visitRegion(store.state, regionId);
      if (state === store.state) return false;
      store.update(state);
      return true;
    },
  };
};
