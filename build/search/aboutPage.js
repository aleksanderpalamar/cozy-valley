import { createPageTags, renderTag } from './pageTags.js';
import { ABOUT_PAGE, SCREENSHOTS } from './siteIdentity.js';

const picture = ({ path, alt, width, height }, loading = 'lazy') =>
  `<img src="./${path}" alt="${alt}" width="${width}" height="${height}" loading="${loading}">`;

export const createAboutPage = (homepage, pix) => `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${ABOUT_PAGE.title}</title>
<meta name="description" content="${ABOUT_PAGE.description}">
<meta name="theme-color" content="#234f36">
<link rel="icon" type="image/png" href="./icons/favicon.png">
${createPageTags(homepage, ABOUT_PAGE).map(renderTag).join('\n')}
<link rel="stylesheet" href="./divulgacao/sobre.css">
</head>
<body>
<main>
<h1>Cozy Valley, um jogo de fazenda para jogar sem pressa</h1>
<p>Você herda a fazenda do avô e recomeça a vida num vale tranquilo, em pixel art. Dá para plantar, pescar, cozinhar, decorar a casa e fazer amizade com os moradores da vila, no seu ritmo. É grátis, em português e roda direto no navegador, no computador ou no celular.</p>
<p><a class="play" href="./">Jogar agora</a></p>
${picture(SCREENSHOTS.farm, 'eager')}

<h2>O que fazer no vale</h2>
<ul>
<li><strong>Cuidar da fazenda:</strong> arar, plantar, regar, colher e criar galinhas.</li>
<li><strong>Deixar a casa do seu jeito:</strong> ampliar os cômodos, fabricar móveis e escolher o lugar de cada um.</li>
<li><strong>Pescar e cozinhar:</strong> onze espécies de peixe, e receitas para preparar no fogão de casa.</li>
<li><strong>Explorar:</strong> as ruínas de Alto-Lume, os cinco níveis da Gruta dos Ecos, com minerais e cristais, e o farol da praia, que pode voltar a acender.</li>
<li><strong>Descobrir histórias:</strong> cartas, lendas e livros da biblioteca contam o passado do vale e da sua família.</li>
</ul>

<h2>De onde vem o vale</h2>
<p>Cozy Valley é inspirado em Stardew Valley, mas a sua história traz elementos do folclore brasileiro. Os moradores contam causos de Saci, Iara, Boitatá e Mula sem Cabeça, e quem caminha com atenção pode encontrar essas lendas pelo caminho. É um jogo independente, sem ligação com os criadores de Stardew Valley.</p>

<h2>Uma vila que tem vida própria</h2>
<p>Em Flora-Lume, cada pessoa tem a sua rotina: trabalha, passeia, volta para casa e dorme na própria cama. Os moradores lembram do que você contou, e as amizades crescem com o tempo.</p>
${picture(SCREENSHOTS.village)}

<h2>Quatro estações, com festas e música</h2>
<p>Primavera, verão, outono e inverno mudam as cores, o clima, o que nasce na terra e os peixes. Cada estação tem a sua festa, com comida e um minijogo, e uma trilha em 8 bits a partir de <em>As Quatro Estações</em>, de Vivaldi.</p>
${picture(SCREENSHOTS.winter)}

<h2>Da fazenda até o mar</h2>
<p>Uma volta a pé liga a estrada, as ruínas, a gruta, a Praia da Maré Mansa e a vila. O dia passa devagar, com amanhecer, pôr do sol e noite de lampiões acesos.</p>
${picture(SCREENSHOTS.beach)}

<h2>Perguntas comuns</h2>
<h3>Preciso pagar ou criar uma conta?</h3>
<p>Não. O jogo é gratuito, não pede cadastro e não tem anúncios.</p>
<h3>Funciona no celular?</h3>
<p>Sim. Os controles de toque aparecem sozinhos, com o aparelho em pé ou deitado. Também dá para instalar como aplicativo.</p>
<h3>Dá para jogar sem internet?</h3>
<p>Sim. Depois da primeira visita, espere o menu mostrar “Pronto para jogar sem internet”. Daí em diante o jogo abre mesmo sem conexão.</p>
<h3>Onde fica a minha partida?</h3>
<p>No seu navegador, em três slots, e ela é salva sozinha. Limpar os dados do navegador apaga as partidas, então exporte um backup de vez em quando.</p>

<h2>Doação via Pix</h2>
<p>Este QR Code é para doações via Pix, de qualquer valor, que ajudam a manter o projeto. Quem recebe é ${pix.receiver}. A doação é voluntária e não libera nada: o jogo é completo para todo mundo.</p>
<img class="pix" src="./divulgacao/pix.svg" alt="QR Code do Pix para ${pix.receiver}" width="228" height="228" loading="lazy">
<p>No celular, copie este código e use o Pix Copia e Cola do seu banco:</p>
<p class="pix-code">${pix.code}</p>

<p><a class="play" href="./">Começar uma vida no vale</a></p>
</main>
<footer><a href="./licencas.html">Código-fonte e licenças</a></footer>
</body>
</html>
`;
