export const answer = (label, reply) => Object.freeze({ label, reply });

export const choice = (answers) => Object.freeze({ answers: Object.freeze(answers) });
