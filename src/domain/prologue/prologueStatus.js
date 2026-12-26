export const PrologueStatus = Object.freeze({ PENDING: 'pending', DONE: 'done' });

const STATUSES = Object.freeze(Object.values(PrologueStatus));

export const isPrologueStatus = (status) => STATUSES.includes(status);

export const isPrologueDone = ({ prologue }) => prologue === PrologueStatus.DONE;

export const completePrologue = (state) =>
  isPrologueDone(state) ? state : { ...state, prologue: PrologueStatus.DONE };
