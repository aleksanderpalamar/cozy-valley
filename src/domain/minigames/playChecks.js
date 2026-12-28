export const isPlayOf = (play, rounds) =>
  typeof play === 'object' && play !== null && Number.isInteger(play.variant) && play.variant in rounds;

export const roundOf = (rounds, round) => round % rounds.length;
