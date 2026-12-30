import { SaveStatus } from './autosave.js';
import { LoadStatus } from './loadResult.js';
import { SaveProblem } from './saveCodec.js';
import { slotNumber } from './slots.js';

export const SaveChoice = Object.freeze({
  NEW_GAME: 'new-game',
  CONTINUE: 'continue',
  PICK: 'pick',
  START: 'start',
  CHARACTER: 'character',
  ERASE: 'erase',
  SAVE: 'save',
  EXPORT: 'export',
  EXPORT_CURRENT: 'export-current',
  IMPORT: 'import',
  REPLACE: 'replace',
  RETRY: 'retry',
  PLAY_UNSAVED: 'play-unsaved',
  DOWNLOAD_RAW: 'download-raw',
  RECOVER: 'recover',
  TITLE: 'title',
  LEAVE: 'leave',
  CLOSE: 'close',
});

export const option = (choice, label) => Object.freeze({ choice, label });

export const Notice = Object.freeze({
  CONTROLS: 'WASD ou setas: mover · números: escolher item · Espaço, E ou clique ao lado: usar e conversar · I: mochila · J: diário',
  WELCOME_BACK: 'Que bom ver você de volta, {nome}! O vale está como você deixou.',
  RECOVERED: 'O último save estava danificado. Recuperei a cópia anterior.',
  UNSAVED: 'Jogando sem salvar. Exporte um backup se quiser guardar o progresso.',
});

export const formatDate = (time) => new Date(time).toLocaleString('pt-BR');

const MENU_LABEL = 'Configurações';

const PROBLEM_LABELS = Object.freeze({
  [SaveStatus.OFF]: 'Sem salvar',
  [SaveStatus.FAILED]: 'Não salvo',
  [SaveStatus.CONFLICT]: 'Outra aba',
  [SaveStatus.INVALID]: 'Não salvo',
});

export const labelMenu = (status) => {
  const problem = PROBLEM_LABELS[status];
  return problem === undefined
    ? { text: MENU_LABEL, hasProblem: false }
    : { text: `${MENU_LABEL} · ${problem}`, hasProblem: true };
};

const STATUS_TEXTS = Object.freeze({
  [SaveStatus.OFF]: 'Esta partida não está em nenhum slot. Use Salvar agora para guardá-la.',
  [SaveStatus.READY]: 'O salvamento automático está ligado.',
  [SaveStatus.SAVING]: 'Salvando agora.',
  [SaveStatus.FAILED]:
    'Não consegui salvar. Vou tentar de novo em instantes. Se continuar, exporte um backup.',
  [SaveStatus.CONFLICT]:
    'Este slot mudou em outra aba, então esta parou de salvar. Para continuar de lá, volte ao menu inicial; para guardar esta partida, salve em outro slot.',
  [SaveStatus.INVALID]:
    'Algo nesta partida ficou inconsistente, então não gravei por cima do seu último save bom. Volte ao menu inicial e continue dele.',
});

export const explainStatus = (status) => STATUS_TEXTS[status] ?? '';

const describeStatus = ({ status, savedAt }) =>
  STATUS_TEXTS[status] ?? `Último save: ${formatDate(savedAt)}.`;

export const describeMenu = (autosave, slotId) => ({
  title: slotId === null ? 'Seu progresso' : `Seu progresso: slot ${slotNumber(slotId)}`,
  text: `${describeStatus(autosave)} O jogo salva sozinho neste navegador. Limpar os dados dele apaga a partida, então vale exportar um backup de vez em quando.`,
  options: [
    option(SaveChoice.CLOSE, 'Voltar ao jogo'),
    option(SaveChoice.SAVE, 'Salvar agora'),
    option(SaveChoice.CHARACTER, 'Sua personagem'),
    option(SaveChoice.EXPORT, 'Exportar backup'),
    option(SaveChoice.IMPORT, 'Importar backup'),
    option(SaveChoice.TITLE, 'Menu inicial'),
  ],
});

const RESCUE_TEXTS = Object.freeze({
  [LoadStatus.DAMAGED]: {
    title: 'Não consegui ler seu progresso',
    text: 'O save e a cópia de segurança estão danificados ou têm dados que não combinam com o jogo. Nada foi apagado: você pode baixar os dados, importar um backup ou usar o slot para outra partida.',
  },
  [LoadStatus.NEWER_VERSION]: {
    title: 'Save de outra versão do jogo',
    text: 'Seu progresso foi salvo por uma versão que esta não sabe ler, provavelmente mais nova. Nada foi apagado: atualize o jogo e tente de novo.',
  },
});

export const describeRescue = (status) => ({
  ...RESCUE_TEXTS[status],
  options: [
    option(SaveChoice.CLOSE, 'Voltar'),
    option(SaveChoice.DOWNLOAD_RAW, 'Baixar dados do save'),
  ],
});

export const describeUnreadable = ({ isPlaying }) => ({
  title: 'Não consegui abrir o armazenamento',
  text: 'O navegador não deixou ler suas partidas. Se houver saves, eles continuam guardados. Feche outras abas do jogo e tente de novo.',
  options: [
    option(SaveChoice.RETRY, 'Tentar de novo'),
    isPlaying
      ? option(SaveChoice.CLOSE, 'Voltar')
      : option(SaveChoice.PLAY_UNSAVED, 'Jogar sem salvar'),
  ],
});

export const UNSAVED_WARNING = Object.freeze({
  title: 'Sair sem salvar?',
  text: 'Há progresso que não está guardado em nenhum slot. Se sair agora, ele se perde.',
  options: [
    option(SaveChoice.CLOSE, 'Voltar ao jogo'),
    option(SaveChoice.SAVE, 'Salvar em um slot'),
    option(SaveChoice.LEAVE, 'Sair sem salvar'),
  ],
});

const ACKNOWLEDGE = [option(SaveChoice.CLOSE, 'Entendi')];

const IMPORT_PROBLEMS = Object.freeze({
  [SaveProblem.UNSUPPORTED]: 'Este backup é de uma versão mais nova do jogo.',
  [SaveProblem.INCONSISTENT]:
    'Este backup tem dados que não combinam com as regras do jogo, como itens ou quantidades impossíveis.',
  [SaveProblem.CORRUPTED]:
    'Este arquivo não é um backup válido do Cozy Valley, está danificado ou é grande demais.',
});

export const describeImportProblem = (problem) => ({
  title: 'Backup não importado',
  text: `${IMPORT_PROBLEMS[problem]} Seu progresso não mudou.`,
  options: ACKNOWLEDGE,
});

export const IMPORT_FAILURE = Object.freeze({
  title: 'Backup não importado',
  text: 'O slot pode ter mudado em outra aba ou o navegador recusou a gravação. Seu progresso não mudou.',
  options: ACKNOWLEDGE,
});

export const SAVE_FAILURE = Object.freeze({
  title: 'Não consegui salvar',
  text: 'O slot pode ter mudado em outra aba ou o navegador recusou a gravação. Confira os slots e tente de novo.',
  options: ACKNOWLEDGE,
});
