import { DESKS } from './desks/desks.js';
import { PlayAction, describePlay } from './playPage.js';

export const createGameTable = ({ show, onChange, onFinish, onLeave, announce = () => {} }) => {
  let table = null;

  const render = (message = null, selected = 0) =>
    show({ ...describePlay({ ...table, message }), selected });

  const change = (play) => {
    if (play === table.play) return;
    table = { ...table, play, hints: 0 };
    onChange(table.gameId, play);
  };

  const finish = (isRight) => {
    const { gameId, desk, play } = table;
    table = null;
    onFinish(gameId, play, desk.conclude(play, { isRight }));
  };

  const move = (step, selected) => {
    const { desk, play } = table;
    const next = desk.apply(play, step);
    if (next !== play) announce(desk.cue);
    change(next);
    render(null, selected);
  };

  const giveHint = (selected) => {
    const { desk, play, hints } = table;
    table = { ...table, hints: hints + 1 };
    render(desk.hint(play, hints), selected);
  };

  const check = (selected) => {
    const review = table.desk.review(table.play);
    if (review.isRight) {
      finish(true);
      return;
    }
    if (review.play !== undefined) change(review.play);
    render(review.text, selected);
  };

  const isReady = () => table.desk.game.isReady(table.play);

  const goTo = (index, selected) => {
    change(table.desk.game.select(table.play, index));
    render(null, selected);
  };

  return {
    isOpen: () => table !== null,
    open(gameId, play) {
      table = { gameId, desk: DESKS[gameId], play, hints: 0 };
      render();
    },
    close() {
      table = null;
    },
    goTo,
    turn(step, selected) {
      const { play } = table;
      const { length } = play.filled ?? play.baskets;
      goTo((play.cursor + step + length) % length, selected);
    },
    perform({ type, move: step }, selected) {
      switch (type) {
        case PlayAction.MOVE:
          return move(step, selected);
        case PlayAction.HINT:
          return giveHint(selected);
        case PlayAction.CHECK:
          return isReady() ? check(selected) : undefined;
        case PlayAction.FINISH:
          return isReady() ? finish(table.desk.review(table.play).isRight) : undefined;
        case PlayAction.RESTART:
          change(table.desk.game.start(table.play.variant));
          return render();
        default:
          table = null;
          return onLeave();
      }
    },
  };
};
