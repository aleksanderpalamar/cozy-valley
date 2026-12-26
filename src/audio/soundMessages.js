const CREDITS =
  'Trilha das estações: “As Quatro Estações”, de Antonio Vivaldi, lida na edição de Le Cène (Amsterdã, 1725; Source gallica.bnf.fr / Bibliothèque nationale de France). Arranjos em 8 bits, tema da abertura e sons: Cozy Valley.';

export const describeSound = (settings, closeChoice) => ({
  title: 'Som',
  text: 'Cada volume fica guardado neste aparelho e vale para todas as partidas.',
  settings,
  labels: {
    groups: { master: 'Geral', music: 'Música', ambience: 'Ambiente', effects: 'Efeitos' },
    on: 'Sim',
    off: 'Não',
  },
  credits: CREDITS,
  back: { choice: closeChoice, label: 'Voltar' },
});
