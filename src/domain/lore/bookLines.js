import { LessonId } from '../library/libraryIds.js';
import { NpcId } from '../npcs.js';

const said = (text, when) => Object.freeze({ text, when: Object.freeze(when) });
const knowing = (...knows) => ({ knows });
const before = (...misses) => ({ misses });

export const BOOK_LINES = Object.freeze({
  [NpcId.BENTO]: Object.freeze([
    said('Vara de pesca é fácil de vender. Difícil é explicar! Passe na Celina antes, {nome}: tem um livrinho azul que ensina melhor do que eu.', before(LessonId.FISHING_BASICS)),
    said('Martelo eu tenho. Paciência para ensinar, não! O “Manual de quem constrói” está na biblioteca, e é de graça. De graça! Eu nem durmo.', before(LessonId.BUILDING_BASICS)),
    said('Você andou lendo sobre orçamento, não é? Seu olho parou no preço e fez conta. Ai, ai, ai. Respeito muito.', knowing(LessonId.BUDGETS)),
  ]),
  [NpcId.AMORA]: Object.freeze([
    said('A Celina contou que você leu sobre descanso. Então prove a teoria: sente ali enquanto a sopa esfria.', knowing(LessonId.WORK_AND_REST)),
    said('Cada pessoa cuida de um jeito, {nome}. Eu cuido com concha cheia. No nosso almoço comunitário, repare: tem gente que cuida lavando prato.', knowing(LessonId.LISTENING)),
  ]),
  [NpcId.TICO]: Object.freeze([
    said('Tem um livro com histórias de carteiro na biblioteca! Eu já entreguei pela cor da janela também. Aí pintaram a janela.', knowing(LessonId.VILLAGE_ROOTS)),
    said('Você leu sobre o céu? Então me diz: aquela nuvem é de chuva ou de coruja?', knowing(LessonId.SKY_SIGNS)),
  ]),
  [NpcId.CELINA]: Object.freeze([
    said('Quer pescar? A estante de pesca fica no canto esquerdo. O primeiro capítulo de “A linha e a água” basta para começar.', before(LessonId.FISHING_BASICS)),
    said('Antes do martelo, o papel. “Manual de quem constrói”, na estante de construção. Leia no seu ritmo: o livro não vai fugir.', before(LessonId.BUILDING_BASICS)),
    said('Você achou a ficha da fazenda. Eu nunca corrigi o bilhete dele. Bibliotecária também sabe quando não carimbar.', knowing(LessonId.LOAN_CARD)),
    said('Então leu sobre o tempo. Não me conte se concordou. Conte em que linha você parou para olhar pela janela.', knowing(LessonId.ATTENTION)),
  ]),
  [NpcId.JASMIM]: Object.freeze([
    said('Sabe aquele livro das quatro estações do vale? Fui eu que escolhi a ordem das cores. Mudei nove vezes.', knowing(LessonId.SEASON_SIGNS)),
    said('Vivaldi pintava com violino, {nome}. Ando tentando o contrário: tocar com tinta. Por enquanto só respinguei.', knowing(LessonId.SEASON_MUSIC)),
  ]),
  [NpcId.NILO]: Object.freeze([
    said('Área e perímetro! Enfim alguém com quem conversar sobre praças. Venha, vamos dar uma volta na praça contando os passos!', knowing(LessonId.SPACES)),
    said('A Celina deixou uma página em branco sobre Alto-Lume. Uma página! Eu ofereci quarenta. Ela disse que é justamente por isso que deixou em branco.', knowing(LessonId.VILLAGE_ROOTS)),
  ]),
  [NpcId.CORA]: Object.freeze([
    said('Vara na mão e cara de dúvida? Todo mundo começa assim. A Celina tem um livro sobre pesca que explica direitinho.', before(LessonId.FISHING_BASICS)),
    said('Livro de pesca acerta quase tudo. Só não explica o silêncio. Esse você aprende aqui.', knowing(LessonId.FISHING_BASICS)),
  ]),
  [NpcId.PINGO]: Object.freeze([
    said('Eu dividi minhas conchas por três e sobrou uma! A que sobra é a mais importante, porque ela não tem dono ainda.', knowing(LessonId.QUANTITIES)),
  ]),
  [NpcId.BREU]: Object.freeze([
    said('Dizem que você leu sobre desculpas. Bom livro. Curto. Desculpa boa também é curta.', knowing(LessonId.MENDING)),
  ]),
});
