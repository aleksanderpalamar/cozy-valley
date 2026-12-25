import { Charisma, resolveCharisma } from './bondLevels.js';
import { answerScene, canApologize, findNextScene, findWound, mendScene } from './bonds.js';
import { ConversationAction, createOption } from './conversationOptions.js';
import { SCENES } from './lore/scenes.js';

const closings = () => [
  createOption('Voltar', ConversationAction.TALK),
  createOption('Até logo', ConversationAction.CLOSE),
];

const describeReply = (state, text) => ({
  state,
  newFacts: [],
  text,
  options: closings(),
  selected: 0,
});

export const listBondOptions = (state, npcId) => {
  if (canApologize(state, npcId)) {
    const { id } = findWound(state, npcId);
    return [createOption('Pedir desculpas', ConversationAction.APOLOGIZE, { sceneId: id })];
  }
  const scene = findNextScene(state, npcId);
  return scene
    ? [createOption('Passar um tempo junto', ConversationAction.SHARE, { sceneId: scene.id })]
    : [];
};

export const shareScene = (state, sceneId) => {
  const { text, hint, answers } = SCENES[sceneId];
  const isPerceptive = resolveCharisma(state).from >= Charisma.COMPANION.from;
  const replies = Object.entries(answers).map(([virtue, { label }]) =>
    createOption(label, ConversationAction.RESPOND, { sceneId, virtue }),
  );
  return {
    state,
    newFacts: [],
    text: isPerceptive ? `${text}\n(${hint})` : text,
    options: [...replies, createOption('Pensar e voltar depois', ConversationAction.CLOSE)],
    selected: replies.length,
  };
};

export const respondToScene = (state, sceneId, virtue) =>
  describeReply(answerScene(state, sceneId, virtue), SCENES[sceneId].answers[virtue].reply);

export const apologize = (state, sceneId) =>
  describeReply(mendScene(state, sceneId), SCENES[sceneId].forgiveness);
