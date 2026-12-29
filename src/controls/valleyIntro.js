const VALLEY_INTRO = Object.freeze({
  title: 'Conheça o vale',
  text: [
    'Cozy Valley é inspirado em Stardew Valley: uma fazenda para cuidar, uma vila para conhecer e dias que passam sem pressa.',
    'A história, porém, é daqui, com elementos do folclore brasileiro. Nos causos dos moradores, nos livros e nos caminhos aparecem o Saci, a Iara, o Boitatá, a Mula sem Cabeça e outras lendas. Nenhuma é inimiga: chegue perto, escute e tire suas conclusões.',
    'Este é um jogo independente, sem ligação com os criadores de Stardew Valley.',
  ].join('\n\n'),
  options: Object.freeze([Object.freeze({ choice: 'close', label: 'Voltar' })]),
});

export const createValleyIntro = (dialog) => {
  let isOpen = false;

  return {
    async open() {
      if (isOpen) return;
      isOpen = true;
      await dialog.ask(VALLEY_INTRO);
      isOpen = false;
    },
  };
};
