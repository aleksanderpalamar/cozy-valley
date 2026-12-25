export const Virtue = Object.freeze({
  EMPATHY: 'empathy',
  RESPECT: 'respect',
  LOVE: 'love',
  HASTE: 'haste',
});

export const reply = (label, text) => Object.freeze({ label, reply: text });

export const createScenes = (npcId) => (name, { answers, ...details }) =>
  Object.freeze({ id: `${npcId}-${name}`, npcId, answers: Object.freeze(answers), ...details });
