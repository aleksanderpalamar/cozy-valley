export const habit = (npcId, blockIndex, when, ...stops) =>
  Object.freeze({ npcId, blockIndex, when, stops: Object.freeze(stops), route: null });
