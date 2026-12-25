import { Topic, listUntold, meet, confide, whatIsKnownBy } from './acquaintance.js';
import { ConversationAction, createOption } from './conversationOptions.js';
import { INTRODUCTION_LINES } from './lore/introductionLines.js';
import { VILLAGER_LINES } from './lore/villagerLines.js';
import { NPCS } from './npcs.js';
import { Gender } from './protagonist/gender.js';
import { describePronouns, isDisclosed } from './protagonist/pronouns.js';

const GENDER_WORDS = Object.freeze({
  [Gender.MAN]: 'Sou homem.',
  [Gender.WOMAN]: 'Sou mulher.',
  [Gender.NON_BINARY]: 'Sou uma pessoa não binária.',
});

const TELLINGS = Object.freeze({
  [Topic.PRONOUNS]: ({ pronouns }) => `Meus pronomes são ${describePronouns(pronouns)}.`,
  [Topic.GENDER]: ({ gender }) => GENDER_WORDS[gender],
});

const closings = () => [
  createOption('Voltar', ConversationAction.TALK),
  createOption('Até logo', ConversationAction.CLOSE),
];

export const resolveIntroduction = ({ protagonist }, npcId) => {
  const name = `Meu nome é ${protagonist.name}.`;
  const introduce = (label, topics) =>
    createOption(label, ConversationAction.INTRODUCE, { topics });
  const withPronouns = isDisclosed(protagonist.pronouns)
    ? [introduce(`${name} ${TELLINGS[Topic.PRONOUNS](protagonist)}`, [Topic.PRONOUNS])]
    : [];
  return {
    text: VILLAGER_LINES[npcId].intro,
    options: [introduce(name, []), ...withPronouns],
  };
};

export const introduce = (state, npcId, topics) => {
  const lines = INTRODUCTION_LINES[npcId];
  return {
    state: meet(state, npcId, topics),
    text: [lines.welcome, ...topics.map((topic) => lines[topic])].join(' '),
    options: [createOption('Continuar', ConversationAction.TALK)],
  };
};

export const listAboutMe = (state, npcId) =>
  listUntold(state, npcId).length > 0
    ? [createOption('Falar sobre mim', ConversationAction.ABOUT_ME)]
    : [];

const describeKnown = ({ pronouns, gender }) => {
  const known = [
    'o seu nome',
    ...(pronouns === null ? [] : ['os seus pronomes']),
    ...(gender === null ? [] : ['a sua identidade']),
  ];
  return known.join(' e ');
};

export const resolveAboutMe = (state, npcId) => ({
  text: `O que você quer contar? ${NPCS[npcId].name} já sabe ${describeKnown(whatIsKnownBy(state, npcId))}. O resto fica com você.`,
  options: [
    ...listUntold(state, npcId).map((topic) =>
      createOption(TELLINGS[topic](state.protagonist), ConversationAction.CONFIDE, { topic }),
    ),
    ...closings(),
  ],
});

export const tellAboutMe = (state, npcId, topic) => ({
  state: confide(state, npcId, topic),
  text: INTRODUCTION_LINES[npcId][topic],
  options: closings(),
});
