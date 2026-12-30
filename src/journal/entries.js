import { villagerVoice } from '../domain/acquaintance.js';
import { listEvidence } from '../domain/inquiry/casework.js';
import { isStarted } from '../domain/inquiry/inquiry.js';
import { EvidenceOrigin } from '../domain/inquiry/inquiryIds.js';
import { RefKind } from '../domain/journal/references.js';
import { LEGENDS } from '../domain/legends/catalog.js';
import { tellAccount } from '../domain/legends/legendTalk.js';
import { sourceOf } from '../domain/library/books.js';
import { EVIDENCE } from '../domain/lore/inquiries/evidence.js';
import { ACCOUNTS } from '../domain/lore/legends/accounts.js';
import { CLUES } from '../domain/lore/legends/clues.js';
import { NPCS } from '../domain/npcs.js';
import { composeLine } from '../domain/protagonist/composeLine.js';
import { narratorVoice } from '../domain/protagonist/voice.js';
import { LESSON_CATALOG } from '../library/lessonCatalog.js';
import { describeSource } from '../library/lessonGuide.js';
import { SPECIES } from '../sea/speciesCatalog.js';
import { JournalSection } from './journalPages.js';

export const Category = Object.freeze({ ...EvidenceOrigin, TALE: 'tale', SIGN: 'sign', SEA_LIFE: 'sea-life' });

export const CATEGORY_NAMES = Object.freeze({
  [Category.OBSERVED]: 'Vi de perto',
  [Category.RECORD]: 'Registro antigo',
  [Category.ACCOUNT]: 'Contaram para mim',
  [Category.BOOK]: 'Li num livro',
  [Category.TALE]: 'Causo contado',
  [Category.SIGN]: 'Sinal de lenda',
  [Category.SEA_LIFE]: 'Vida no mar',
});

const SECTIONS = Object.freeze({
  [Category.OBSERVED]: JournalSection.CLUES,
  [Category.RECORD]: JournalSection.CLUES,
  [Category.SIGN]: JournalSection.CLUES,
  [Category.ACCOUNT]: JournalSection.ACCOUNTS,
  [Category.TALE]: JournalSection.ACCOUNTS,
  [Category.BOOK]: JournalSection.KNOWLEDGE,
  [Category.SEA_LIFE]: JournalSection.SEA_LIFE,
});

const entry = (category, entryId, details) => ({
  sketches: [],
  isStack: false,
  regionId: null,
  caseId: null,
  refs: [],
  ...details,
  entryId: `${category}:${entryId}`,
  category,
  section: SECTIONS[category],
});

const toChapterRef = (lessonId) => {
  const { bookId, chapterId } = sourceOf(lessonId);
  return { kind: RefKind.CHAPTER, bookId, chapterId };
};

const describeEvidence = (state, evidenceId) => {
  const { origin, title, text, context, regionId, caseId, sketches, isStack, lessonId } = EVIDENCE[evidenceId];
  const refs = [{ kind: RefKind.EVIDENCE, id: evidenceId }, ...(lessonId ? [toChapterRef(lessonId)] : [])];
  return entry(origin, evidenceId, {
    title,
    text,
    context,
    regionId,
    caseId: isStarted(state, caseId) ? caseId : null,
    sketches,
    isStack,
    refs,
  });
};

const evidenceNeeds = (condition) =>
  Object.values(EVIDENCE).flatMap(({ when }) => when[condition] ?? []);
const CLUES_IN_CASES = Object.freeze(evidenceNeeds('clues'));
const LESSONS_IN_CASES = Object.freeze(evidenceNeeds('knows'));

const listLegendSigns = (state) =>
  state.folklore.clues
    .filter((clueId) => !CLUES_IN_CASES.includes(clueId))
    .map((clueId) => {
      const { label, text, place, legendIds } = CLUES[clueId];
      return entry(Category.SIGN, clueId, {
        title: label,
        text: composeLine(text, narratorVoice(state.protagonist)),
        context: legendIds.map((legendId) => LEGENDS[legendId].title).join(', ') || 'Caderno do seu avô',
        regionId: place?.regionId ?? null,
      });
    });

const listTales = (state) =>
  state.folklore.accounts.map((accountId) => {
    const { npcId, legendId } = ACCOUNTS[accountId];
    return entry(Category.TALE, accountId, {
      title: LEGENDS[legendId].title,
      text: composeLine(tellAccount(state, accountId).text, villagerVoice(state, npcId)),
      context: NPCS[npcId].name,
    });
  });

const listLessons = (state) =>
  state.library.lessons
    .filter((lessonId) => !LESSONS_IN_CASES.includes(lessonId))
    .map((lessonId) => {
      const { title, learned, use } = LESSON_CATALOG[lessonId];
      return entry(Category.BOOK, lessonId, {
        title,
        text: `${learned} ${use}`,
        context: describeSource(lessonId),
        refs: [toChapterRef(lessonId)],
      });
    });

const listSeaLife = ({ sea }) =>
  sea.sightings.map((speciesId) => {
    const { name, text, kind, regionId } = SPECIES[speciesId];
    return entry(Category.SEA_LIFE, speciesId, { title: name, text, context: kind, regionId });
  });

export const listEntries = (state) => [
  ...listEvidence(state).map((evidenceId) => describeEvidence(state, evidenceId)),
  ...listLegendSigns(state),
  ...listTales(state),
  ...listLessons(state),
  ...listSeaLife(state),
];

export const findEntry = (state, entryId) =>
  listEntries(state).find((candidate) => candidate.entryId === entryId) ?? null;
