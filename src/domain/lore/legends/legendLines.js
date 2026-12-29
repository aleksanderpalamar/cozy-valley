import { ClueId, EncounterId, LegendId } from '../../legends/legendIds.js';
import { LessonId } from '../../library/libraryIds.js';
import { NpcId } from '../../npcs.js';
import { QuestId } from '../../questIds.js';

const said = (text, when) => Object.freeze({ text, when: Object.freeze(when) });
const knowing = (...legends) => ({ legends });
const answered = (encounterId, answerId) => ({ answered: { [encounterId]: answerId } });
const { WHIRLWIND, LOW_LIGHT, RIVER_SONG, FAR_HOOVES, BARE_GROUND, ROOT_KNOCKS } = EncounterId;

export const LEGEND_LINES = Object.freeze({
  [NpcId.BENTO]: Object.freeze([
    said('O Nilo veio me explicar que casco à noite é eco de carroça. Que carroça, {nome}? Eu sou o único aqui com carroça, e ela estava dormindo!', knowing(LegendId.MULA)),
    said('Ouvi dizer que você abriu passagem para um redemoinho. Muito educado da sua parte. Freguês que gira também é freguês.', answered(WHIRLWIND, 'yield')),
  ]),
  [NpcId.AMORA]: Object.freeze([
    said('O Pingo quer saber que cara tem a Cuca. Eu disse: a cara de quem precisa dormir. Ele correu para se olhar no espelho.', knowing(LegendId.CUCA)),
    said('Você perguntou se ela precisava de ajuda. No escuro, sem saber quem era. Meu bem, essa história andou anos precisando de alguém que perguntasse.', answered(FAR_HOOVES, 'ask')),
    said('A cuia da estrada estava cheia hoje. Não fui eu que enchi. Pode deixar que eu sei quem foi, e sei agradecer: tem bolo.', answered(FAR_HOOVES, 'water')),
    said('Contaram que você abriu caminho na estrada, de noite, e não saiu contando vantagem. Dá para conhecer uma pessoa pelo que ela não espalha.', answered(FAR_HOOVES, 'yield')),
  ]),
  [NpcId.TICO]: Object.freeze([
    said('Você bateu na raiz e ela RESPONDEU?! Eu bati na porta do correio hoje e ninguém respondeu, e olha que eu estava lá dentro!', answered(ROOT_KNOCKS, 'knock')),
    said('Você assobiou DE VOLTA para ele?! Eu treinei o meu assobio a semana toda. Até agora só respondeu a chaleira da Dona Amora.', answered(WHIRLWIND, 'whistle')),
    said('Minha mãe já ouviu a mesma história em três vilas, com três finais. Perguntei qual era o certo. Ela escreveu: “o da vila em que você está dormindo”.', knowing(LegendId.MATINTA)),
  ]),
  [NpcId.CELINA]: Object.freeze([
    said('Dizem que você agradeceu a uma árvore em voz alta. Eu agradeço às estantes há anos. Em voz baixa, claro. É uma biblioteca.', answered(ROOT_KNOCKS, 'thank')),
    said('A letra do seu avô muda no caderno quinze. Fica maior. Quem anota causo não economiza papel, pelo visto.', { clues: [ClueId.FIRST_PAGE] }),
    said('O Tico me contou das folhas. Pedi para copiar e arquivei todas as versões, sem escolher a certa. Há um ano eu não teria conseguido.', { completed: [QuestId.LOOSE_PAGES] }),
    said('Alguém leu a estante de folclore e devolveu os livros na ordem. Desconfio de você. É um elogio, para constar.', { knows: [LessonId.STORY_KEEPING] }),
  ]),
  [NpcId.JASMIM]: Object.freeze([
    said('Você encostou o ouvido na raiz. Eu faço isso com semente. Quem passa acha estranho. Quem encosta entende.', answered(ROOT_KNOCKS, 'listen')),
    said('O Tico me mostrou onde você achou as folhas. Fiz um ponto de tinta para cada uma. Ligando os pontos, não dá desenho nenhum. Dá um passeio.', { completed: [QuestId.LOOSE_PAGES] }),
    said('Tentei pintar o Curupira. Fiz só as pegadas, indo para o lado errado. A Celina olhou e virou o quadro de cabeça para baixo. Ficou melhor.', knowing(LegendId.CURUPIRA)),
  ]),
  [NpcId.NILO]: Object.freeze([
    said('Você cobriu a minha brasa! Eu ia dizer que tinha tudo sob controle, mas o capim inteiro está de testemunha. Obrigado. Agora apago duas vezes.', answered(LOW_LIGHT, 'cover')),
    said('Achei um anel de capim deitado em volta das minhas pedras. Você ficou olhando até apagar, foi? Eu teria corrido. É por isso que eu nunca vejo o final.', answered(LOW_LIGHT, 'watch')),
    said('Três pedras em fila! Entendi o recado na hora. Bem, quase na hora. Já coloquei um balde de areia do lado. Avisar também é apagar fogo.', answered(LOW_LIGHT, 'warn')),
  ]),
  [NpcId.CORA]: Object.freeze([
    said('O Pingo disse que o rio respondeu com três notas. Só conheço uma pessoa capaz de cantarolar para um rio. Desafinou? Ótimo. O rio também desafina.', answered(RIVER_SONG, 'hum')),
    said('Gente que se senta para ouvir está em falta, {nome}. Você ficou na margem até o fim da canção. O Pingo me contou, e eu não achei exagero. Pela primeira vez.', answered(RIVER_SONG, 'listen')),
    said('Você deu boa-noite para o rio e foi para casa. Parece pouco. Conheço muita gente que não sabe ir embora sem bater a porta.', answered(RIVER_SONG, 'goodnight')),
  ]),
  [NpcId.PINGO]: Object.freeze([
    said('Você pegou a folha do Saci NO AR! Agora me ensina a desamarrar dezessete nós? Não é para nada. É que eu estou sentado aqui desde ontem.', answered(WHIRLWIND, 'catch')),
    said('O Bento falou que o Saci pega coisas. Eu deixei uma concha para ele. Ele trocou por outra! Ou era a mesma, com saudade.', knowing(LegendId.SACI)),
  ]),
  [NpcId.BREU]: Object.freeze([
    said('Nasceu um broto lá. Um. Eu olhei bastante tempo. Não vou dizer que foi a água. Também não vou dizer que não foi.', answered(BARE_GROUND, 'water')),
    said('Coloquei uma pedra a mais na roda. Maior. Para quem quiser sentar. Você mostrou onde.', answered(BARE_GROUND, 'sit')),
    said('Prometer volta é coisa séria. Você prometeu lá, e o lugar ouviu. Eu também, de longe. Não precisa ter pressa. Só não pode esquecer.', answered(BARE_GROUND, 'promise')),
  ]),
});
