import { FACTS } from '../domain/lore/facts.js';

export const NotebookAction = Object.freeze({
  READ_FACT: 'read-fact',
  BROWSE: 'browse',
  CLOSE: 'close',
});

const createOption = (label, type, details = {}) => ({ label, action: { type, ...details } });

export const closeOption = () => createOption('Fechar', NotebookAction.CLOSE);

const countNotes = (known) =>
  known > 0 ? `\nSuas anotações: ${known} de ${Object.keys(FACTS).length}.` : '';

export const listNotes = (text, { exploration }) => {
  const notes = Object.keys(FACTS)
    .filter((factId) => exploration.facts.includes(factId))
    .map((factId) => ({
      ...createOption(FACTS[factId].title, NotebookAction.READ_FACT, { factId }),
      section: FACTS[factId].kind,
    }));
  return { text: `${text}${countNotes(notes.length)}`, options: [...notes, closeOption()] };
};

export const readNote = (factId) => ({
  text: FACTS[factId].summary,
  options: [createOption('Voltar às anotações', NotebookAction.BROWSE), closeOption()],
});
