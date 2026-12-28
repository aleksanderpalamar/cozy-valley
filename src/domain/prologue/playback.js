import { LEAVING_MS, OPENING_MS } from './pacing.js';

export const Phase = Object.freeze({
  OPENING: 'opening',
  TELLING: 'telling',
  LEAVING: 'leaving',
  ENDED: 'ended',
});

export const startPlayback = () => ({ shot: 0, line: 0, phase: Phase.OPENING, elapsedMs: 0 });

const enter = (state, changes) => ({ ...state, ...changes, elapsedMs: 0 });

const phaseLength = (timeline, { shot, line, phase }) => {
  switch (phase) {
    case Phase.OPENING:
      return OPENING_MS;
    case Phase.TELLING:
      return timeline[shot].lineMs[line];
    case Phase.LEAVING:
      return LEAVING_MS;
    default:
      return Infinity;
  }
};

const tellNext = (timeline, state) =>
  state.line + 1 < timeline[state.shot].lineMs.length
    ? enter(state, { line: state.line + 1 })
    : enter(state, { phase: Phase.LEAVING });

const openNext = (timeline, state) =>
  state.shot + 1 < timeline.length
    ? enter(state, { shot: state.shot + 1, line: 0, phase: Phase.OPENING })
    : enter(state, { phase: Phase.ENDED });

const moveOn = (timeline, state) => {
  switch (state.phase) {
    case Phase.OPENING:
      return enter(state, { phase: Phase.TELLING });
    case Phase.TELLING:
      return tellNext(timeline, state);
    case Phase.LEAVING:
      return openNext(timeline, state);
    default:
      return state;
  }
};

export const tick = (timeline, state, elapsedMs) => {
  if (state.phase === Phase.ENDED) return state;
  let current = { ...state, elapsedMs: state.elapsedMs + elapsedMs };
  while (current.elapsedMs >= phaseLength(timeline, current)) {
    const leftMs = current.elapsedMs - phaseLength(timeline, current);
    current = { ...moveOn(timeline, current), elapsedMs: leftMs };
  }
  return current.phase === Phase.ENDED ? enter(current, {}) : current;
};

export const advance = (timeline, state) =>
  state.phase === Phase.LEAVING ? state : moveOn(timeline, state);

export const leave = (state) =>
  [Phase.LEAVING, Phase.ENDED].includes(state.phase) ? state : enter(state, { phase: Phase.LEAVING });

export const skip = (state) =>
  state.phase === Phase.ENDED ? state : enter(state, { phase: Phase.ENDED });
