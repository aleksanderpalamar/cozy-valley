import { REGIONS, RegionId } from '../domain/regions.js';
import { SaveStatus } from './autosave.js';
import { LoadStatus } from './loadResult.js';
import { SaveProblem } from './saveCodec.js';

export const SaveChoice = Object.freeze({
  SAVE: 'save',
  EXPORT: 'export',
  IMPORT: 'import',
  REPLACE: 'replace',
  RETRY: 'retry',
  START_OVER: 'start-over',
  PLAY_UNSAVED: 'play-unsaved',
  DOWNLOAD_RAW: 'download-raw',
  CLOSE: 'close',
});

const option = (choice, label) => Object.freeze({ choice, label });

export const Notice = Object.freeze({
  CONTROLS: 'WASD ou setas: mover · 1 a 9: escolher item · Espaço ou E: usar e conversar',
  WELCOME_BACK: 'Que bom te ver de volta! O vale está como você deixou.',
  RECOVERED: 'O último save estava danificado. Recuperei a cópia anterior.',
  UNSAVED: 'Jogando sem salvar. Exporte um backup se quiser guardar o progresso.',
});

const formatDate = (time) => new Date(time).toLocaleString('pt-BR');

export const STATUS_LABELS = Object.freeze({
  [SaveStatus.OFF]: 'Sem salvar',
  [SaveStatus.READY]: 'Progresso',
  [SaveStatus.SAVING]: 'Salvando',
  [SaveStatus.SAVED]: 'Salvo',
  [SaveStatus.FAILED]: 'Não salvo',
  [SaveStatus.CONFLICT]: 'Outra aba',
});

const STATUS_TEXTS = Object.freeze({
  [SaveStatus.OFF]: 'O salvamento automático está desligado nesta partida.',
  [SaveStatus.READY]: 'O salvamento automático está ligado.',
  [SaveStatus.SAVING]: 'Salvando agora.',
  [SaveStatus.FAILED]:
    'Não consegui salvar. Vou tentar de novo em instantes. Se continuar, exporte um backup.',
  [SaveStatus.CONFLICT]:
    'O jogo foi salvo em outra aba, então esta parou de salvar. Recarregue a página para continuar de lá.',
});

const describeStatus = ({ status, savedAt }) =>
  STATUS_TEXTS[status] ?? `Último save: ${formatDate(savedAt)}.`;

export const describeMenu = (autosave) => ({
  title: 'Seu progresso',
  text: `${describeStatus(autosave)} O jogo salva sozinho neste navegador. Limpar os dados dele apaga a partida, então vale exportar um backup de vez em quando.`,
  options: [
    option(SaveChoice.CLOSE, 'Voltar ao jogo'),
    option(SaveChoice.SAVE, 'Salvar agora'),
    option(SaveChoice.EXPORT, 'Exportar backup'),
    option(SaveChoice.IMPORT, 'Importar backup'),
  ],
});

const RESCUE_TEXTS = Object.freeze({
  [LoadStatus.DAMAGED]: {
    title: 'Não consegui ler seu progresso',
    text: 'O save e a cópia de segurança estão danificados. Nada foi apagado: escolha o que fazer.',
  },
  [LoadStatus.NEWER_VERSION]: {
    title: 'Save de outra versão do jogo',
    text: 'Seu progresso foi salvo por uma versão que esta não sabe ler, provavelmente mais nova. Nada foi apagado: atualize o jogo e tente de novo.',
  },
  [LoadStatus.UNREADABLE]: {
    title: 'Não consegui abrir o armazenamento',
    text: 'O navegador não deixou ler seu progresso. Se houver um save, ele continua guardado. Feche outras abas do jogo e tente de novo.',
  },
});

const RETRY = option(SaveChoice.RETRY, 'Tentar de novo');

export const describeRescue = (status) => ({
  ...RESCUE_TEXTS[status],
  options:
    status === LoadStatus.UNREADABLE
      ? [RETRY, option(SaveChoice.PLAY_UNSAVED, 'Jogar sem salvar')]
      : [
          RETRY,
          option(SaveChoice.IMPORT, 'Importar backup'),
          option(SaveChoice.DOWNLOAD_RAW, 'Baixar dados do save'),
          option(SaveChoice.START_OVER, 'Começar do zero'),
        ],
});

export const START_OVER_CONFIRMATION = Object.freeze({
  title: 'Começar do zero?',
  text: 'A partida nova vai ocupar o lugar do save atual, e isso não pode ser desfeito.',
  options: [
    option(SaveChoice.CLOSE, 'Voltar'),
    option(SaveChoice.START_OVER, 'Sim, começar do zero'),
  ],
});

export const describeImport = ({ savedAt, data }) => ({
  title: 'Trocar pela partida do backup?',
  text: `Backup de ${formatDate(savedAt)}, em ${REGIONS[data.location?.regionId ?? RegionId.FARM].name}, com ${data.balance} moedas. Ele substitui o progresso deste navegador. Para guardar a partida atual, exporte antes.`,
  options: [option(SaveChoice.CLOSE, 'Cancelar'), option(SaveChoice.REPLACE, 'Trocar')],
});

const ACKNOWLEDGE = [option(SaveChoice.CLOSE, 'Entendi')];

export const describeImportProblem = (problem) => ({
  title: 'Backup não importado',
  text:
    problem === SaveProblem.UNSUPPORTED
      ? 'Este backup é de uma versão mais nova do jogo. Seu progresso não mudou.'
      : 'Este arquivo não é um backup válido do Cozy Valley ou está danificado. Seu progresso não mudou.',
  options: ACKNOWLEDGE,
});

export const IMPORT_FAILURE = Object.freeze({
  title: 'Backup não importado',
  text: 'O navegador não conseguiu gravar o backup. Seu progresso não mudou.',
  options: ACKNOWLEDGE,
});
