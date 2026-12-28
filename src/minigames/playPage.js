import { drawPieceIcon } from './art/pieceIcons.js';

export const PlayAction = Object.freeze({
  MOVE: 'move',
  HINT: 'hint',
  CHECK: 'check',
  FINISH: 'finish',
  RESTART: 'restart',
  LEAVE: 'leave',
});

export const PLAY_PAGE = 'play';

const KEYS_HINT = 'A/D: mudar de lugar · W/S: escolher · E: confirmar · Q: letra · Esc: guardar e fechar';
const CARE = 'Quando quiser';

const createControl = (label, type, looks = {}) => ({
  label,
  action: Object.freeze({ type }),
  section: CARE,
  ...looks,
});

const listPieces = (gameId, desk, play) =>
  desk.listTools(play).map(({ move, pieceId, ...looks }) => ({
    ...looks,
    section: 'Na mesa',
    picture: pieceId === null ? undefined : drawPieceIcon(gameId, pieceId),
    action: Object.freeze({ type: PlayAction.MOVE, move }),
  }));

const listControls = (desk, play) => {
  const isAvailable = desk.game.isReady(play);
  return [
    createControl('Uma dica', PlayAction.HINT),
    createControl(desk.checkLabel, PlayAction.CHECK, { isAvailable }),
    ...(desk.finishLabel === null
      ? []
      : [createControl(desk.finishLabel, PlayAction.FINISH, { isAvailable })]),
    createControl('Recomeçar', PlayAction.RESTART, { isAvailable }),
    createControl('Guardar e voltar depois', PlayAction.LEAVE),
  ];
};

export const describePlay = ({ gameId, desk, play, message = null }) => ({
  page: PLAY_PAGE,
  title: desk.title,
  hint: KEYS_HINT,
  text: message ?? desk.describePlace(play),
  board: desk.createBoard(play),
  options: [...listPieces(gameId, desk, play), ...listControls(desk, play)],
});
