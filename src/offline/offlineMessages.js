import { OfflineStatus } from './offlineClient.js';

export const OFFLINE_TEXTS = Object.freeze({
  [OfflineStatus.PREPARING]: 'Guardando o jogo para jogar sem internet…',
  [OfflineStatus.READY]: 'Pronto para jogar sem internet',
  [OfflineStatus.INCOMPLETE]:
    'Ainda não dá para jogar sem internet. Tento de novo quando houver conexão.',
  [OfflineStatus.UPDATE_READY]: 'Há uma atualização do jogo.',
  [OfflineStatus.UPDATE_BLOCKED]: 'Feche as outras janelas e abas do jogo para atualizar.',
  [OfflineStatus.UPDATE_FAILED]:
    'Não consegui baixar a atualização. O jogo segue na versão atual.',
  [OfflineStatus.INSECURE]: 'Sem HTTPS, o jogo não fica guardado para jogar sem internet.',
});

export const UPDATE_HINT = 'Volte ao menu inicial quando quiser aplicar.';

export const UPDATE_LABEL = 'Atualizar agora';

export const UPDATE_STATUSES = Object.freeze([
  OfflineStatus.UPDATE_READY,
  OfflineStatus.UPDATE_BLOCKED,
]);
