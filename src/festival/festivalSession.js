import { openFestival } from '../domain/festival/festivalClock.js';
import { FESTIVAL_MOMENTS } from '../domain/festival/festivalMoments.js';
import { composeLine } from '../domain/protagonist/composeLine.js';
import { narratorVoice } from '../domain/protagonist/voice.js';
import { keepMoment } from '../domain/story.js';
import { createGameTable } from '../minigames/gameTable.js';
import { StationAction } from './stationView.js';
import { createStations } from './stations/stations.js';

const CLOSED = null;

export const createFestivalSession = (context) => {
  const { store, render, companions, dance, showMoment, announce, resizeText = () => {} } = context;
  let view = CLOSED;
  let station = null;

  const show = (next) => {
    view =
      next === CLOSED
        ? CLOSED
        : {
            selected: 0,
            isError: false,
            ...next,
            text: composeLine(next.text, narratorVoice(store.state.protagonist)),
          };
    render(view);
  };

  const remember = (activityId) => {
    const momentId = FESTIVAL_MOMENTS[activityId] ?? null;
    if (momentId === null) return;
    const state = keepMoment(store.state, momentId);
    if (state === store.state) return;
    store.update(state);
    showMoment(momentId);
  };

  const table = createGameTable({
    show,
    announce,
    onChange: (_gameId, play) => station.keep(play),
    onFinish: (_gameId, play, text) => station.finish(play, text),
    onLeave: () => close(),
  });

  const stations = createStations({
    state: () => store.state,
    update: store.update,
    show,
    remember,
    companions,
    dance,
    playGame: table.open,
  });

  const close = () => {
    if (view === CLOSED) return;
    dance.stop();
    table.close();
    station = null;
    show(CLOSED);
  };

  const perform = (action, index) => {
    if (table.isOpen()) table.perform(action, index);
    else if (action.type === StationAction.CLOSE) close();
    else station.perform(action);
  };

  const choose = (index) => {
    const option = view?.options[index];
    if (option !== undefined && option.isAvailable !== false) perform(option.action, index);
  };

  return {
    isOpen: () => view !== CLOSED,
    open(stationId) {
      if (openFestival(store.state) === null) return;
      station = stations[stationId];
      station.open();
    },
    close,
    choose,
    confirm: () => choose(view?.selected),
    navigate(step) {
      if (view === CLOSED) return;
      const { length } = view.options;
      show({ ...view, selected: (view.selected + step + length) % length });
    },
    turn(step) {
      if (table.isOpen()) table.turn(step, view.selected);
    },
    pickSpot(index) {
      if (table.isOpen()) table.goTo(index, view.selected);
    },
    nextPage: resizeText,
  };
};
