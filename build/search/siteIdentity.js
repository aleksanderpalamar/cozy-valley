const SHARE_SIZE = Object.freeze({ width: 1200, height: 630 });

export const ABOUT_PATH = 'sobre.html';
export const SITE_NAME = 'Cozy Valley';
export const AUTHOR = 'Aleksander Palamar';

export const GAME_PAGE = Object.freeze({
  path: '',
  title: 'Cozy Valley: jogo de fazenda em pixel art no navegador',
  description:
    'Jogo de fazenda em pixel art, grátis e em português, direto no navegador. Plante, pesque, decore a casa e conheça os moradores do vale, até sem internet.',
});

export const ABOUT_PAGE = Object.freeze({
  path: ABOUT_PATH,
  title: 'Conheça Cozy Valley, um jogo de fazenda aconchegante',
  description:
    'Veja o que fazer em Cozy Valley: cuidar da fazenda, pescar, explorar a gruta, consertar o farol e viver as quatro estações com os moradores da vila.',
});

export const SHARE_IMAGE = Object.freeze({
  ...SHARE_SIZE,
  path: 'divulgacao/compartilhar.png',
  type: 'image/png',
  alt: 'Título de Cozy Valley sobre a fazenda, com casa, horta cercada, árvores e lago em pixel art',
});

const screenshot = (path, alt) => Object.freeze({ ...SHARE_SIZE, path, alt });

export const SCREENSHOTS = Object.freeze({
  farm: screenshot('divulgacao/fazenda.webp', 'Fazenda de manhã, com a casa, a horta cercada, o espantalho e o lago'),
  village: screenshot('divulgacao/vila.webp', 'Praça da vila ao entardecer, com a fonte, a barraca de frutas e os lampiões acesos'),
  beach: screenshot('divulgacao/praia.webp', 'Praia ao pôr do sol, com o farol listrado, palmeiras, conchas e o mar'),
  winter: screenshot('divulgacao/inverno.webp', 'Praça da vila coberta de neve, com moradores em volta da fonte'),
});
