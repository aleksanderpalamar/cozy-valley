import { isMet, resolvePage } from './conditions.js';
import { ConversationAction, createOption } from './conversationOptions.js';
import { findFestiveLine } from './festival/festiveTalk.js';
import { listTestimonies } from './inquiry/inquiryTalk.js';
import { LEGENDS } from './legends/catalog.js';
import { listAccounts, tellAccount } from './legends/legendTalk.js';
import { learnFacts } from './exploration.js';
import { DAY_LINES } from './lore/dayLines.js';
import { FACTS } from './lore/facts.js';
import { KNOWLEDGE, findSubjects } from './lore/knowledge.js';
import { findRelations } from './lore/relations.js';
import { NPCS } from './npcs.js';

const NEIGHBORS_SECTION = 'Moradores';
const NEXT_LINE = 1;
export const LEGENDS_SECTION = 'Causos e lendas';

const farewells = () => [
  createOption('Voltar', ConversationAction.TALK),
  createOption('Até logo', ConversationAction.CLOSE),
];

const followUps = () => [
  createOption('Perguntar mais', ConversationAction.ASK),
  createOption('Até logo', ConversationAction.CLOSE),
];

const inSection = (section, option) => ({ ...option, section });

export const resolveSmallTalk = (state, npcId) => {
  const subjects = findSubjects(state, npcId).map((factId) =>
    inSection(
      FACTS[factId].kind,
      createOption(FACTS[factId].title, ConversationAction.ASK_SUBJECT, { factId }),
    ),
  );
  const neighbors = findRelations(npcId).map((relation) =>
    inSection(
      NEIGHBORS_SECTION,
      createOption(NPCS[relation.npcId].name, ConversationAction.ASK_NEIGHBOR, {
        neighborId: relation.npcId,
      }),
    ),
  );
  const legends = listAccounts(state, npcId).map(({ id, legendId }) =>
    inSection(
      LEGENDS_SECTION,
      createOption(LEGENDS[legendId].title, ConversationAction.ASK_LEGEND, { accountId: id }),
    ),
  );
  return {
    text: `Sobre o que você quer falar com ${NPCS[npcId].name}?`,
    options: [...listTestimonies(state, npcId), ...subjects, ...legends, ...neighbors, ...farewells()],
  };
};

export const askAboutSubject = (state, npcId, factId) => {
  const learned = learnFacts(state, [factId]);
  return {
    state: learned,
    isNew: learned !== state,
    text: resolvePage(state, KNOWLEDGE[npcId][factId].pages).text,
    options: followUps(),
  };
};

export const askAboutLegend = (state, accountId) => ({
  ...tellAccount(state, accountId),
  options: followUps(),
});

export const askAboutDay = (state, npcId, doing) => ({
  text: findFestiveLine(state, npcId, NEXT_LINE) ?? DAY_LINES[npcId][doing],
  options: followUps(),
});

export const askAboutNeighbor = (state, npcId, neighborId) => {
  const { view, later } = findRelations(npcId).find((relation) => relation.npcId === neighborId);
  return {
    text: later && isMet(state, later.when) ? later.view : view,
    options: followUps(),
  };
};
