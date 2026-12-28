import { Weather } from '../climate/weatherConfig.js';
import { NpcId } from '../npcs.js';
import { Season } from '../time/calendar.js';

const said = (text, when) => Object.freeze({ text, when: Object.freeze(when) });
const during = (season, text) => said(text, { seasons: [season] });
const under = (weather, text) => said(text, { weathers: [weather] });

const talk = ({ spring, summer, autumn, winter, rain, snow }) =>
  Object.freeze([
    during(Season.SPRING, spring),
    during(Season.SUMMER, summer),
    during(Season.AUTUMN, autumn),
    during(Season.WINTER, winter),
    under(Weather.RAIN, rain),
    under(Weather.SNOW, snow),
  ]);

export const SEASON_LINES = Object.freeze({
  [NpcId.BENTO]: talk({
    spring: 'Primavera! Chegaram mudas de morango. Só vendo nesta época, porque morango não espera ninguém.',
    summer: 'No verão eu vendo tomate e reclamo do calor. O calor eu dou de graça.',
    autumn: 'Outono é a época em que todo mundo enche o baú. Eu também encho. De folhas, sem querer.',
    winter: 'No inverno a barraca fica magra: couve, rabanete, nabo e pão. Dá sopa todo dia. Alguém reclamou? Eu não.',
    rain: 'Opa! Chuva! Eu avisei? Avisei! Hoje a pechincha é de verdade, mas só pelo prazer da conversa.',
    snow: 'Neve no chapéu do cogumelo. Ele ficou elegante. Eu fiquei com frio. Entre, entre!',
  }),
  [NpcId.AMORA]: talk({
    spring: 'Na primavera eu cozinho com a janela aberta. O cheiro sai para passear e volta com gente.',
    summer: 'No verão eu uso muito tomate e pouco fogo. Hoje a sopa é fria, e o Bento pediu mais.',
    autumn: 'No outono seu avô trazia abóbora no carrinho e fingia que era presente. Era o preço do almoço.',
    winter: 'Inverno foi feito para panela grande. Couve, nabo e pinhão. O resto é companhia.',
    rain: 'Ouça a chuva no telhado, {querida|querido|meu bem}. É a única visita que faz barulho e não quer nada em troca.',
    snow: 'Coloquei mais lenha na lareira. Quando neva, a porta fica encostada: ninguém precisa bater.',
  }),
  [NpcId.TICO]: talk({
    spring: 'Na primavera aparece caminho novo! Quer dizer, o caminho é o mesmo, mas tem flor em cima.',
    summer: 'Terminei as entregas e vou à praia com o Pingo. É uma expedição. Tem balde e tudo.',
    autumn: 'As folhas cobriram a trilha inteira. Agora eu exploro com os pés. Croc, croc, croc!',
    winter: 'No inverno dá para ver as pegadas de todo mundo. Já descobri quem anda até a fonte de madrugada. Não conto!',
    rain: 'Carta não pode molhar, carteiro pode. Está na regra. Eu que escrevi.',
    snow: 'Fiz um boneco de neve carteiro! Ele não entrega nada, mas a postura é ótima.',
  }),
  [NpcId.CELINA]: talk({
    spring: 'Toda primavera eu anoto o dia da primeira flor. Nunca é o mesmo. É a minha estatística favorita.',
    summer: 'Dias longos. As pessoas acham que ganharam tempo. Ganharam luz, que já é bastante.',
    autumn: 'No outono as folhas caem sem drama. Tento ler do mesmo jeito: viro a página e não me agarro à anterior.',
    winter: 'O inverno é a estação dos leitores. Almoço aqui dentro, perto da estante de viagens.',
    rain: 'Chove, e a biblioteca enche. Ninguém admite que veio pelos livros. Eu finjo acreditar.',
    snow: 'A neve faz com a vila o que o silêncio faz com a sala: não acrescenta nada e muda tudo.',
  }),
  [NpcId.JASMIM]: talk({
    spring: 'Tudo resolveu abrir de uma vez! Eu não dou conta de pintar. Nem preciso, né? É só olhar.',
    summer: 'No verão eu gasto toda a minha tinta amarela. Vale cada gota.',
    autumn: 'De tarde eu vou para a estrada pintar as árvores. Elas trocam de cor mais rápido que eu troco de pincel.',
    winter: 'No inverno as sementes estão embaixo da terra sem fazer nada. É a parte mais importante do trabalho delas.',
    rain: 'A chuva lava as cores e devolve mais vivas. Hoje eu pinto da janela, com o vidro ajudando.',
    snow: 'Dizem que a neve é branca. Olhe na sombra: azul, lilás, um tiquinho de rosa. Que mentirosa mais linda!',
  }),
  [NpcId.NILO]: talk({
    spring: 'Nasceu musgo novo na praça antiga! Alto-Lume está vazia há mais de cem anos e continua ganhando roupa nova.',
    summer: 'Pedra no verão queima a mão! Por isso eu trabalho cedo e deixo a filosofia para a sombra da tarde.',
    autumn: 'Varri a praça antiga e as folhas voltaram. Varri de novo. Aí entendi que elas também são moradoras.',
    winter: 'O gelo é o único que mexe nas pedras sem me pedir licença. Marco cada uma e espero o degelo.',
    rain: 'Com chuva eu vou incomodar a Celina. Ela chama de visita. Eu chamo de pesquisa.',
    snow: 'Com neve em cima, as colunas caídas parecem camas. Alto-Lume dormindo, enfim. Bonito, não é?',
  }),
  [NpcId.CORA]: talk({
    spring: 'Na primavera o mar ainda está gelado e já se acha verão. Conheço gente assim.',
    summer: 'Verão. O Pingo só sai da água para perguntar se já pode voltar.',
    autumn: 'O vento virou. Outono no mar não tem folha, tem luz mais baixa. Preste atenção às cinco da tarde.',
    winter: 'O inverno esvazia a praia e deixa só quem gosta dela. Pode ficar.',
    rain: 'Chuva no mar é água voltando para casa. Com a minha idade, eu não corro mais dela.',
    snow: 'Neve na areia dura pouco. Por isso eu largo tudo e venho ver.',
  }),
  [NpcId.PINGO]: talk({
    spring: 'As conchas da primavera são as mais novinhas! Eu falo baixo com elas.',
    summer: 'VERÃO! O Tico vem de tarde! A gente vai cavar um buraco até o outro lado do buraco!',
    autumn: 'Uma folha veio voando até a praia! Ela andou mais que eu. Guardei junto das conchas.',
    winter: 'Eu respiro e sai fumaça! Sou um dragão pequeno. A vovó Cora disse que combina.',
    rain: 'A dona da sopa deixa eu ver a chuva pela janela da cantina. Eu escolho uma gota no vidro e torço por ela!',
    snow: 'Eu comi neve! Tem gosto de… nada! É o melhor nada que eu já comi!',
  }),
  [NpcId.BREU]: talk({
    spring: 'A água da gruta corre mais depressa na primavera. Quatro notas, em vez de três.',
    summer: 'Aqui dentro o verão não entra. Se o calor pesar… há lugar para dois.',
    autumn: 'O vento trouxe uma folha até a segunda lâmpada da gruta. Não varri. Ela veio de tão longe.',
    winter: 'No inverno, a gruta é mais quente que lá fora. Os morcegos ficam mais perto. Eu também gosto.',
    rain: 'Está chovendo lá em cima. Aqui ela só chega amanhã, uma gota de cada vez.',
    snow: 'Nevou, não foi? Dá para saber daqui. O eco fica mais macio.',
  }),
});
