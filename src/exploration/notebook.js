import { listChapters } from '../domain/chapters.js';
import { isMet } from '../domain/conditions.js';
import { CHOICES } from '../domain/lore/choices.js';
import { describeAge, findKnownEvents } from '../domain/lore/chronology.js';
import { FACTS } from '../domain/lore/facts.js';
import { MOMENTS } from '../domain/lore/moments.js';
import { PROFILES } from '../domain/lore/profiles.js';
import { TODAY_PAGE } from '../domain/lore/todayPage.js';
import { LEGENDS } from '../domain/legends/catalog.js';
import { listFoundPages } from '../domain/legends/folklore.js';
import { describeLegend, listKnownLegends, listNotebookPages } from '../legends/legendNotes.js';
import { NPCS } from '../domain/npcs.js';
import { hasHeard, isDecided } from '../domain/story.js';
import { describeBond, describeCharisma } from '../village/describeBond.js';
import { describeAcquaintance } from './describeAcquaintance.js';
import { closeOption, createOption, listAnswers } from './pointOptions.js';

export const NotebookAction = Object.freeze({
  READ_FACT: 'read-fact',
  READ_NEIGHBOR: 'read-neighbor',
  READ_MOMENTS: 'read-moments',
  READ_TIMELINE: 'read-timeline',
  READ_TODAY: 'read-today',
  READ_BONDS: 'read-bonds',
  READ_ACQUAINTANCES: 'read-acquaintances',
  READ_LEGEND: 'read-legend',
  READ_LOOSE_PAGES: 'read-loose-pages',
  BROWSE: 'browse',
});

const Section = Object.freeze({ NEIGHBORS: 'Moradores', VALLEY: 'O vale e você', LEGENDS: 'Causos e lendas' });
const EVENTS_FOR_TIMELINE = 2;
const ENTRIES_PER_PAGE = 3;
const BONDS_PER_PAGE = 5;

const backOptions = () => [
  createOption('Voltar às anotações', NotebookAction.BROWSE),
  closeOption(),
];

const countNotes = (known) =>
  known > 0 ? `\nSuas anotações: ${known} de ${Object.keys(FACTS).length}.` : '';

const inSection = (section, option) => ({ ...option, section });

const findHeard = (state, npcId) => listChapters(npcId).filter(({ id }) => hasHeard(state, id));

const listFacts = ({ exploration }) =>
  Object.keys(FACTS)
    .filter((factId) => exploration.facts.includes(factId))
    .map((factId) =>
      inSection(
        FACTS[factId].kind,
        createOption(FACTS[factId].title, NotebookAction.READ_FACT, { factId }),
      ),
    );

const listNeighbors = (state) =>
  Object.keys(NPCS)
    .filter((npcId) => findHeard(state, npcId).length > 0)
    .map((npcId) =>
      inSection(
        Section.NEIGHBORS,
        createOption(NPCS[npcId].name, NotebookAction.READ_NEIGHBOR, { npcId }),
      ),
    );

const listValleyPages = (state) =>
  [
    {
      isOpen: isMet(state, TODAY_PAGE.when),
      option: createOption(TODAY_PAGE.title, NotebookAction.READ_TODAY),
    },
    {
      isOpen: findKnownEvents(state).length >= EVENTS_FOR_TIMELINE,
      option: createOption('O tempo do vale', NotebookAction.READ_TIMELINE),
    },
    {
      isOpen: state.metNpcs.length > 0,
      option: createOption('Quem me conhece', NotebookAction.READ_ACQUAINTANCES),
    },
    {
      isOpen: Object.keys(state.bonds.answers).length > 0,
      option: createOption('Laços', NotebookAction.READ_BONDS),
    },
    {
      isOpen: state.story.moments.length > 0,
      option: createOption('Momentos guardados', NotebookAction.READ_MOMENTS),
    },
  ]
    .filter(({ isOpen }) => isOpen)
    .map(({ option }) => inSection(Section.VALLEY, option));

const listLegends = (state) =>
  [
    ...(listFoundPages(state).length > 0
      ? [createOption('O caderno número quinze', NotebookAction.READ_LOOSE_PAGES)]
      : []),
    ...listKnownLegends(state).map((legendId) =>
      createOption(LEGENDS[legendId].title, NotebookAction.READ_LEGEND, { legendId }),
    ),
  ].map((option) => inSection(Section.LEGENDS, option));

export const listNotes = (text, state) => {
  const facts = listFacts(state);
  return {
    text: `${text}${countNotes(facts.length)}`,
    options: [...facts, ...listLegends(state), ...listValleyPages(state), ...listNeighbors(state), closeOption()],
  };
};

export const readNote = (factId) => ({ text: FACTS[factId].summary, options: backOptions() });

const readPage = (entries, page, type, { size = ENTRIES_PER_PAGE, ...details } = {}) => {
  const start = page * size;
  const next =
    start + size < entries.length
      ? [createOption('Virar a página', type, { ...details, page: page + 1 })]
      : [];
  return {
    text: entries.slice(start, start + size).join('\n'),
    options: [...next, ...backOptions()],
  };
};

export const readNeighbor = (state, { npcId, page = 0 }) => {
  const isWellKnown = listChapters(npcId).every(
    ({ id, isAside }) => isAside || hasHeard(state, id),
  );
  const { roots, care, time } = PROFILES[npcId];
  const entries = [
    describeBond(state, npcId),
    roots,
    ...findHeard(state, npcId).map(({ summary }) => `· ${summary}`),
    ...(isWellKnown ? [care, time] : []),
  ];
  return readPage(entries, page, NotebookAction.READ_NEIGHBOR, { npcId });
};

export const readBonds = (state, { page = 0 }) => {
  const entries = [
    describeCharisma(state),
    ...state.metNpcs.map((npcId) => `${NPCS[npcId].name}: ${describeBond(state, npcId)}`),
  ];
  return readPage(entries, page, NotebookAction.READ_BONDS, { size: BONDS_PER_PAGE });
};

export const readAcquaintances = (state, { page = 0 }) =>
  readPage(
    state.metNpcs.map((npcId) => describeAcquaintance(state, npcId)),
    page,
    NotebookAction.READ_ACQUAINTANCES,
    { size: BONDS_PER_PAGE },
  );

export const readMoments = ({ story }, { page = 0 }) => {
  const entries = story.moments.map(
    (momentId) => `${MOMENTS[momentId].title}: ${MOMENTS[momentId].memory}`,
  );
  return readPage(entries, page, NotebookAction.READ_MOMENTS);
};

export const readTimeline = (state, { page = 0 }) => {
  const entries = findKnownEvents(state).map(
    (event) => `${describeAge(event)} · ${event.title}: ${event.text}`,
  );
  return readPage(entries, page, NotebookAction.READ_TIMELINE);
};

export const readLegend = (state, { legendId, page = 0 }) =>
  readPage(describeLegend(state, legendId), page, NotebookAction.READ_LEGEND, { legendId });

export const readLoosePages = (state, { page = 0 }) =>
  readPage(listNotebookPages(state), page, NotebookAction.READ_LOOSE_PAGES, { size: 1 });

export const readToday = (state) => {
  const { choiceId, text } = TODAY_PAGE;
  if (!isDecided(state, choiceId)) return { text, ...listAnswers(choiceId) };
  return {
    text: CHOICES[choiceId].answers[state.story.choices[choiceId]].reply,
    options: backOptions(),
  };
};
