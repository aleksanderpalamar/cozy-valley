import { draftOf, editionOf, finishWork, hasJoined, keepDraft, recordActivity } from '../../domain/festival/editions.js';
import { currentFestival } from '../../domain/festival/festivalClock.js';
import { Involvement } from '../../domain/festival/festivalIds.js';
import { GAMES } from '../../domain/minigames/games.js';
import { DESKS } from '../../minigames/desks/desks.js';
import { StationAction, choose, leaveOption } from '../stationView.js';
import { GAME_TEXTS } from './gameTexts.js';

const { PLAY, REPLAY, WATCH } = StationAction;

export const createGameStation = (gameId, tools) => {
  const { state, update, show, playGame, remember } = tools;
  const { title, instructions, createBoard } = DESKS[gameId];
  const texts = GAME_TEXTS[gameId];
  const readEdition = () => editionOf(state(), currentFestival(state()));
  const readWork = () => readEdition().works[gameId] ?? null;
  const readDraft = () => draftOf(state(), gameId);

  const showIntroduction = () =>
    show({
      page: `${gameId}-start`,
      title,
      text: instructions,
      options: [
        choose(readDraft() === null ? texts.start : 'Continuar de onde parei', PLAY),
        choose('Só olhar um pouco', WATCH),
        leaveOption(),
      ],
    });

  const showWork = (play, text) =>
    show({
      page: `${gameId}-done`,
      title,
      text,
      board: createBoard(play, { isEditing: false }),
      options: [
        leaveOption('Aproveitar a festa'),
        readDraft() === null
          ? choose(texts.replay, REPLAY)
          : choose('Continuar o que comecei', PLAY),
      ],
    });

  const open = () => {
    const work = readWork();
    if (work === null) showIntroduction();
    else showWork(work, texts.done);
  };

  const watch = () => {
    update(recordActivity(state(), gameId, Involvement.WATCHED));
    show({
      page: `${gameId}-watch`,
      title,
      text: texts.watch,
      options: [choose('Experimentar também', PLAY), leaveOption('Até logo')],
    });
  };

  const startRound = () => GAMES[gameId].start(currentFestival(state()).year - 1);

  return {
    open,
    perform({ type }) {
      switch (type) {
        case PLAY:
          return playGame(gameId, readDraft() ?? startRound());
        case REPLAY:
          return playGame(gameId, GAMES[gameId].start(readWork().variant + 1));
        case WATCH:
          return watch();
        default:
          return open();
      }
    },
    keep: (play) => update(keepDraft(state(), gameId, play)),
    finish(play, text) {
      const isFirst = !hasJoined(state(), gameId);
      update(finishWork(state(), gameId, play));
      showWork(play, text);
      if (isFirst) remember(gameId);
    },
  };
};
