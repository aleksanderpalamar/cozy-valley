import { PushStatus } from './pushClient.js';

export const PushChoice = Object.freeze({ ENABLE: 'enable', DISABLE: 'disable', LATER: 'later' });

export const PUSH_INVITE = Object.freeze({
  title: 'Avisos de versão nova',
  text: 'O jogo pode mostrar uma notificação quando sair uma versão nova. Você decide quando atualizar.\n\nNão há propaganda. Para entregar o aviso, guardamos só o endereço que o seu navegador cria para isso.\n\nDá para mudar depois em Configurações → Atualizações.',
  options: Object.freeze([
    Object.freeze({ choice: PushChoice.ENABLE, label: 'Ativar notificações' }),
    Object.freeze({ choice: PushChoice.LATER, label: 'Agora não' }),
  ]),
});

export const PUSH_TEXTS = Object.freeze({
  [PushStatus.ON]: 'As notificações de versão nova estão ativadas neste aparelho.',
  [PushStatus.OFF]: 'As notificações de versão nova estão desativadas neste aparelho.',
  [PushStatus.DENIED]:
    'O navegador está bloqueando as notificações. Para receber os avisos, libere as notificações deste site nas configurações do navegador e volte aqui.',
  [PushStatus.FAILED]: 'Não consegui ativar as notificações. Confira a internet e tente de novo.',
  [PushStatus.NEEDS_INSTALL]:
    'No iPhone e no iPad, as notificações funcionam com o jogo adicionado à Tela de Início.',
  [PushStatus.UNSUPPORTED]: 'Este navegador não oferece notificações.',
});

const ENABLE = Object.freeze({ choice: PushChoice.ENABLE, label: 'Ativar notificações' });

const PUSH_OPTIONS = Object.freeze({
  [PushStatus.ON]: Object.freeze([
    Object.freeze({ choice: PushChoice.DISABLE, label: 'Desativar notificações' }),
  ]),
  [PushStatus.OFF]: Object.freeze([ENABLE]),
  [PushStatus.FAILED]: Object.freeze([ENABLE]),
});

export const listPushOptions = (status) => PUSH_OPTIONS[status] ?? [];

export const describeRefusal = (status) => ({
  title: PUSH_INVITE.title,
  text: PUSH_TEXTS[status],
  options: [{ choice: PushChoice.LATER, label: 'Entendi' }],
});
