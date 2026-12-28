import { CHOICES } from '../domain/lore/choices.js';

export const PointAction = Object.freeze({
  ANSWER: 'answer',
  STAY: 'stay',
  HANG_CLAPPER: 'hang-clapper',
  RING: 'ring',
  LISTEN: 'listen',
  LEAF: 'leaf',
  MEND: 'mend',
  KINDLE: 'kindle',
  WATCH: 'watch',
  CLOSE: 'close',
});

export const createOption = (label, type, details = {}) => ({ label, action: { type, ...details } });

export const closeOption = (label = 'Fechar') => createOption(label, PointAction.CLOSE);

export const listAnswers = (choiceId) => {
  const answers = Object.entries(CHOICES[choiceId].answers).map(([answerId, { label }]) =>
    createOption(label, PointAction.ANSWER, { choiceId, answerId }),
  );
  return { options: [...answers, closeOption('Agora não')], selected: answers.length };
};

export const listPauses = (pointId) => [
  createOption('Ficar mais um pouco', PointAction.STAY, { pointId }),
  closeOption('Seguir caminho'),
];
