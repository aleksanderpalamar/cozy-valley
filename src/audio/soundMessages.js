export const describeSound = (settings, closeChoice) => ({
  title: 'Som',
  text: 'Cada volume fica guardado neste aparelho e vale para todas as partidas.',
  settings,
  labels: {
    groups: { master: 'Geral', music: 'Música', ambience: 'Ambiente', effects: 'Efeitos' },
    on: 'Sim',
    off: 'Não',
  },
  back: { choice: closeChoice, label: 'Voltar' },
});
