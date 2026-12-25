import { createProtagonist } from '../domain/protagonist/protagonist.js';
import { REGIONS, RegionId } from '../domain/regions.js';
import { LoadStatus } from './loadResult.js';
import { SaveChoice, formatDate, option } from './saveMessages.js';
import { slotNumber } from './slots.js';

export const SlotPurpose = Object.freeze({
  NEW_GAME: 'new-game',
  CONTINUE: 'continue',
  SAVE: 'save',
  EXPORT: 'export',
  IMPORT: 'import',
});

const HEADINGS = Object.freeze({
  [SlotPurpose.NEW_GAME]: { title: 'Novo jogo', text: 'Escolha onde a nova partida vai morar.' },
  [SlotPurpose.CONTINUE]: { title: 'Continuar', text: 'Escolha uma partida para continuar.' },
  [SlotPurpose.SAVE]: {
    title: 'Salvar agora',
    text: 'Escolha onde salvar. O slot escolhido passa a receber o salvamento automático.',
  },
  [SlotPurpose.EXPORT]: { title: 'Exportar backup', text: 'Escolha a partida para exportar.' },
  [SlotPurpose.IMPORT]: { title: 'Importar backup', text: 'Escolha o slot que vai receber o backup.' },
});

const BACK = option(SaveChoice.CLOSE, 'Voltar');
const CONTINUE_OPTIONS = Object.freeze([
  BACK,
  option(SaveChoice.IMPORT, 'Importar backup'),
  option(SaveChoice.EXPORT, 'Exportar backup'),
]);
const EXPORT_OPTIONS = Object.freeze([
  BACK,
  option(SaveChoice.EXPORT_CURRENT, 'Exportar partida aberta'),
]);

const ANY_SLOT = Object.freeze([
  LoadStatus.EMPTY,
  LoadStatus.LOADED,
  LoadStatus.RECOVERED,
  LoadStatus.DAMAGED,
  LoadStatus.NEWER_VERSION,
]);
const ENABLED_STATUSES = Object.freeze({
  [SlotPurpose.NEW_GAME]: ANY_SLOT,
  [SlotPurpose.CONTINUE]: ANY_SLOT.filter((status) => status !== LoadStatus.EMPTY),
  [SlotPurpose.SAVE]: ANY_SLOT,
  [SlotPurpose.EXPORT]: Object.freeze([LoadStatus.LOADED, LoadStatus.RECOVERED]),
  [SlotPurpose.IMPORT]: ANY_SLOT,
});

const placeOf = ({ location }) => REGIONS[location?.regionId ?? RegionId.FARM].name;

const summarizeSave = ({ savedAt, data }) => [
  placeOf(data),
  formatDate(savedAt),
  `${data.balance} moedas`,
];

const describeContent = ({ status, save }) => {
  switch (status) {
    case LoadStatus.EMPTY:
      return { title: 'Vazio', details: ['Nenhuma partida salva'] };
    case LoadStatus.DAMAGED:
      return { title: 'Save danificado', details: ['Não consegui ler esta partida'] };
    case LoadStatus.NEWER_VERSION:
      return { title: 'Outra versão', details: ['Salvo por uma versão mais nova do jogo'] };
    case LoadStatus.RECOVERED:
      return {
        title: save.data.protagonist.name,
        details: [...summarizeSave(save), 'Cópia anterior: o save recente está danificado'],
      };
    default:
      return {
        title: save.data.protagonist.name,
        details: summarizeSave(save),
      };
  }
};

const resolveOptions = (purpose, isPlaying) => {
  if (purpose === SlotPurpose.CONTINUE) return CONTINUE_OPTIONS;
  return purpose === SlotPurpose.EXPORT && isPlaying ? EXPORT_OPTIONS : [BACK];
};

export const describeSlots = (purpose, slots, { activeSlotId, isPlaying }) => ({
  ...HEADINGS[purpose],
  slots: slots.map((slot) => ({
    slotId: slot.slotId,
    label: `Slot ${slotNumber(slot.slotId)}`,
    status: slot.status,
    isActive: slot.slotId === activeSlotId,
    isEnabled: ENABLED_STATUSES[purpose].includes(slot.status),
    protagonist: slot.save?.data.protagonist ?? createProtagonist(),
    canErase: slot.status !== LoadStatus.EMPTY,
    ...describeContent(slot),
  })),
  options: resolveOptions(purpose, isPlaying),
});

const summarize = (slot) => {
  const { title, details } = describeContent(slot);
  return `Slot ${slotNumber(slot.slotId)}: ${[title, ...details].join(', ')}.`;
};

const describeOverwrite = (title, consequence, label) => (slot) => ({
  title,
  text: `${summarize(slot)} ${consequence} Isso não pode ser desfeito.`,
  options: [option(SaveChoice.CLOSE, 'Cancelar'), option(SaveChoice.REPLACE, label)],
});

export const describeNewGameOver = describeOverwrite(
  'Substituir esta partida?',
  'Ela será substituída por uma partida nova.',
  'Substituir',
);

export const describeSaveOver = describeOverwrite(
  'Sobrescrever este slot?',
  'Ele será substituído pela partida aberta.',
  'Sobrescrever',
);

export const describeImportOver = (save) =>
  describeOverwrite(
    'Trocar pela partida do backup?',
    `O backup é de ${save.data.protagonist.name}, salvo em ${formatDate(save.savedAt)}, em ${placeOf(save.data)}, com ${save.data.balance} moedas, e vai ocupar este slot.`,
    'Trocar',
  );

const ACTIVE_ERASE_NOTE = 'É a partida aberta: ela continua, mas sem salvar, até você escolher outro slot.';

export const describeErase = (slot, isActive) => ({
  title: 'Excluir esta partida?',
  text: [summarize(slot), isActive ? ACTIVE_ERASE_NOTE : null, 'Isso não pode ser desfeito.']
    .filter(Boolean)
    .join(' '),
  options: [option(SaveChoice.CLOSE, 'Cancelar'), option(SaveChoice.ERASE, 'Excluir')],
});

export const ERASE_FAILURE = Object.freeze({
  title: 'Slot não excluído',
  text: 'O slot pode ter mudado em outra aba ou o navegador recusou. A partida continua guardada.',
  options: [option(SaveChoice.CLOSE, 'Entendi')],
});
