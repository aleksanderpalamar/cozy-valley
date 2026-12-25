const GETTING_ACQUAINTED = Object.freeze({ fromDay: 2 });

export const createChapters = (npcId) => ({
  chapter: ({ when = {}, ...details }) =>
    Object.freeze({
      npcId,
      choiceId: null,
      facts: Object.freeze([]),
      isAside: false,
      when: Object.freeze({ ...GETTING_ACQUAINTED, ...when }),
      ...details,
    }),
  aside: (details) =>
    Object.freeze({ npcId, choiceId: null, facts: Object.freeze([]), isAside: true, ...details }),
});
