import { FAILURE_MESSAGES } from '../failureMessages.js';

export const StationAction = Object.freeze({
  OPEN: 'open',
  CLOSE: 'close',
  PLAY: 'play',
  REPLAY: 'replay',
  WATCH: 'watch',
  GIVE: 'give',
  WANT: 'want',
  HELP: 'help',
  CONFIRM: 'confirm',
  TASTE: 'taste',
  SIT: 'sit',
  INVITE: 'invite',
  LIST_GUESTS: 'list-guests',
  DANCE: 'dance',
  REST: 'rest',
  TAKE: 'take',
});

export const choose = (label, type, details = {}, looks = {}) => ({
  label,
  action: Object.freeze({ type, ...details }),
  ...looks,
});

export const leaveOption = (label = 'Agora não') => choose(label, StationAction.CLOSE);

export const backOption = (label = 'Voltar') => choose(label, StationAction.OPEN);

export const describeRefusal = (view, { reason }) => ({
  ...view,
  isError: true,
  text: FAILURE_MESSAGES[reason],
});
