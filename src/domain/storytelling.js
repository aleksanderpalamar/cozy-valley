import { ConversationAction, createOption } from './conversationOptions.js';
import { findNewFacts } from './exploration.js';
import { CHAPTERS } from './lore/chapters.js';
import { CHOICES } from './lore/choices.js';
import { hearChapter, isDecided, makeChoice } from './story.js';

const closings = () => [
  createOption('Voltar', ConversationAction.TALK),
  createOption('Até logo', ConversationAction.CLOSE),
];

const listAnswers = (choiceId) => [
  ...Object.entries(CHOICES[choiceId].answers).map(([answerId, { label }]) =>
    createOption(label, ConversationAction.ANSWER, { choiceId, answerId }),
  ),
  createOption('Preciso pensar um pouco', ConversationAction.CLOSE),
];

const describeEnd = (state, choiceId) => {
  if (choiceId === null || isDecided(state, choiceId)) return { options: closings(), selected: 0 };
  const options = listAnswers(choiceId);
  return { options, selected: options.length - 1 };
};

export const tellChapter = (state, chapterId, page) => {
  const { pages, choiceId, facts } = CHAPTERS[chapterId];
  const text = pages[page];
  if (page < pages.length - 1) {
    const next = createOption('…', ConversationAction.HEAR, { chapterId, page: page + 1 });
    return { state, newFacts: [], text, options: [next], selected: 0 };
  }
  return {
    state: hearChapter(state, chapterId),
    newFacts: findNewFacts(state, facts),
    text,
    ...describeEnd(state, choiceId),
  };
};

export const answerChoice = (state, choiceId, answerId) => ({
  state: makeChoice(state, choiceId, answerId),
  newFacts: [],
  text: CHOICES[choiceId].answers[answerId].reply,
  options: closings(),
  selected: 0,
});
