import { SearchOutcome, UpdateOutcome } from '../offline/offlineStates.js';
import { PUSH_TEXTS, listPushOptions } from '../push/pushMessages.js';

export const UpdateChoice = Object.freeze({
  APPLY: 'apply',
  LATER: 'later',
  SEARCH: 'search',
  RETRY: 'retry',
  CLOSE: 'close',
});

const TITLE = 'Atualizações';
const NEWS_LAYOUT = 'news';
const CLOSE = Object.freeze({ choice: UpdateChoice.CLOSE, label: 'Voltar' });
const RETRY = Object.freeze({ choice: UpdateChoice.RETRY, label: 'Tentar de novo' });
const UNDERSTOOD = Object.freeze({ choice: UpdateChoice.CLOSE, label: 'Entendi' });

const joinParts = (...parts) => parts.filter(Boolean).join('\n\n');

const describeNews = (release) =>
  joinParts(
    release?.summary,
    (release?.highlights ?? []).map((highlight) => `• ${highlight}`).join('\n'),
  );

export const describePanel = (installed, release) => {
  const available = release ? `v${release.version}` : 'uma versão mais nova';
  return {
    title: 'Nova versão do Cozy Valley',
    layout: NEWS_LAYOUT,
    text: joinParts(
      `Versão instalada: ${installed}\nVersão disponível: ${available}`,
      describeNews(release),
      'Sua partida é salva antes de atualizar. Se deixar para depois, a versão nova entra quando você fechar o jogo e abrir de novo.',
    ),
    options: [
      { choice: UpdateChoice.APPLY, label: 'Atualizar agora' },
      { choice: UpdateChoice.LATER, label: 'Mais tarde' },
    ],
  };
};

export const describeSettings = ({ installed, hasUpdate, pushStatus }) => ({
  title: TITLE,
  text: joinParts(
    `Versão instalada: ${installed}${hasUpdate ? '\nHá uma versão nova pronta para instalar.' : ''}`,
    PUSH_TEXTS[pushStatus],
  ),
  options: [
    { choice: UpdateChoice.SEARCH, label: hasUpdate ? 'Ver a versão nova' : 'Procurar atualização' },
    ...listPushOptions(pushStatus),
    CLOSE,
  ],
});

const SEARCH_TEXTS = Object.freeze({
  [SearchOutcome.CURRENT]: 'Você já está com a versão mais recente.',
  [SearchOutcome.OFFLINE]: 'Não consegui procurar. Confira a internet e tente de novo.',
  [SearchOutcome.FAILED]:
    'A versão nova não foi baixada por inteiro. O jogo continua na versão atual.',
});

export const describeSearch = (outcome, release = null) => ({
  title: TITLE,
  layout: NEWS_LAYOUT,
  text: joinParts(SEARCH_TEXTS[outcome], describeNews(release)),
  options: outcome === SearchOutcome.CURRENT ? [UNDERSTOOD] : [RETRY, CLOSE],
});

export const SEARCHING = Object.freeze({
  title: TITLE,
  text: 'Procurando uma versão nova e baixando, se houver…',
});

export const APPLYING = Object.freeze({
  title: 'Atualizando',
  text: 'Salvando sua partida e preparando a versão nova…',
});

export const describeUnsaved = (reason) => ({
  title: 'Atualização não feita',
  text: joinParts(
    'Não atualizei porque não consegui confirmar que sua partida está salva. O jogo continua aberto na versão atual.',
    reason,
  ),
  options: [RETRY, CLOSE],
});

const PROBLEM_TEXTS = Object.freeze({
  [UpdateOutcome.BLOCKED]:
    'O jogo está aberto em outra aba ou janela. Feche as outras e tente de novo. Sua partida está salva.',
  [UpdateOutcome.FAILED]: 'A versão nova não respondeu. Sua partida está salva; tente de novo.',
});

export const describeProblem = (outcome) => ({
  title: 'Atualização não feita',
  text: PROBLEM_TEXTS[outcome],
  options: [RETRY, CLOSE],
});
