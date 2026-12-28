const LONGEST_FRAME_MS = 100;

export const frameMsOf = ({ game }) => Math.min(game.loop.delta, LONGEST_FRAME_MS);
