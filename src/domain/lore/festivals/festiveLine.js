import { FestivalPhase } from '../../festival/festivalIds.js';

const { NEAR, PREPARING, OPEN, AFTERGLOW } = FestivalPhase;

const said = (festivalId, phases, text, when) =>
  Object.freeze({
    text,
    when: Object.freeze({ festival: Object.freeze({ id: festivalId, phases }), ...when }),
  });

export const linesOf = (festivalId) =>
  Object.freeze({
    before: (text, when = {}) => said(festivalId, [NEAR, PREPARING], text, when),
    during: (text, when = {}) => said(festivalId, [OPEN], text, when),
    after: (text, when = {}) => said(festivalId, [AFTERGLOW], text, when),
  });
