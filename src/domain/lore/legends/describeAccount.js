export const told = (text, when = {}) => Object.freeze({ text, when: Object.freeze(when) });

export const intimate = (text, when = {}) =>
  Object.freeze({ text, when: Object.freeze(when), isIntimate: true });

export const account = (npcId, legendId, stance, when, ...pages) =>
  Object.freeze({
    id: `${npcId}-${legendId}`,
    npcId,
    legendId,
    stance,
    when: Object.freeze(when),
    pages: Object.freeze(pages),
  });
