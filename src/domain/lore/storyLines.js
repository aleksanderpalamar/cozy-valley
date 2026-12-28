import { NpcId } from '../npcs.js';
import { QuestId } from '../questIds.js';
import { ChapterId, ChoiceId } from './storyIds.js';

const said = (text, when) => Object.freeze({ text, when: Object.freeze(when) });
const chose = (choiceId, answerId) => ({ chose: { [choiceId]: answerId } });
const after = (questId) => ({ completed: [questId] });

export const STORY_LINES = Object.freeze({
  [NpcId.BENTO]: Object.freeze([
    said('Fechei um domingo. Fui até a fonte, dei a volta e voltei. O mundo não acabou, {nome}! Estou um pouco decepcionado e muito descansado.', chose(ChoiceId.SUNDAY, 'close')),
    said('Coloquei a cadeira do lado da barraca. No domingo sentaram três pessoas e ninguém comprou nada. Foi o melhor movimento do mês!', chose(ChoiceId.SUNDAY, 'open')),
    said('Voltei à gruta, {nome}! O Breu me mostrou onde pisar e onde não respirar muito forte. Não vendi nada, não comprei nada. Que lugar!', after(QuestId.BOX)),
    said('A Dona Amora dobrou a encomenda de rabanete, porque agora tem visita no almoço. Amizade é ótima para o comércio!', after(QuestId.TABLE)),
  ]),
  [NpcId.AMORA]: Object.freeze([
    said('Hoje almocei sentada, {nome}. O Tico achou que eu estava doente. Mandei ele sentar também.', { heard: [ChapterId.AMORA_STANDING] }),
    said('A Cora vem ao meio-dia e traz o neto. Discordamos do sal, do seu avô e do tempo. Não há tempero melhor.', after(QuestId.TABLE)),
    said('Lembrei de mais um domingo em que eu chamei. Já são nove. Vou escrever junto com as receitas.', chose(ChoiceId.LAST_BOWL, 'invited')),
    said('Achei um par de botas velhas no armário. Subi só até a primeira curva do morro. Que vista, {querida|querido|meu bem}! Aquele teimoso tinha razão.', chose(ChoiceId.LAST_BOWL, 'happy')),
    said('Hoje fiquei zangada com seu avô enquanto cortava cebola. Depois ri. Depois coloquei mais água na sopa. Foi um dia bem completo.', chose(ChoiceId.LAST_BOWL, 'both')),
  ]),
  [NpcId.TICO]: Object.freeze([
    said('Fui até a pedra que pisca, {nome}! Encostei a mão e tudo! Risquei o “em breve” do mapa e escrevi “pedra morna, muito simpática”.', chose(ChoiceId.FIRST_STEP, 'go')),
    said('Continuo olhando a mata daqui. Já sei a hora em que cada coruja sai. Nenhum mapa tem isso!', chose(ChoiceId.FIRST_STEP, 'wait')),
    said('Colei um cartão novo na parede. Este não tem carimbo: é um desenho da nossa praça. Vou mandar para a minha mãe.', { heard: [ChapterId.TICO_POSTCARDS] }),
    said('Guardei aquela carta por tanto tempo que a mochila ficou leve demais sem ela. Agora levo um bolinho no lugar.', { heard: [ChapterId.TICO_LETTER] }),
  ]),
  [NpcId.CELINA]: Object.freeze([
    said('Escrevi a primeira página, {nome}. Tem duas rasuras e um lugar em branco. Mostrei à Jasmim antes de poder me arrepender.', chose(ChoiceId.FIRST_PAGE, 'write')),
    said('Abri o décimo segundo caderno. Na capa, em vez de “notas”, escrevi “livro”. Ninguém reparou. Eu reparei.', chose(ChoiceId.FIRST_PAGE, 'listen')),
    said('A ficha da Noite sem Lume está pronta, e o Nilo assinou embaixo. Assinou por cima, na verdade. A letra dele não cabe em lugar nenhum.', after(QuestId.VERSIONS)),
    said('Uma visita que lê devagar vale por dez que leem muito. Fique à vontade.', { heard: [ChapterId.CELINA_MINUTES] }),
  ]),
  [NpcId.JASMIM]: Object.freeze([
    said('Mandei o “sim”, {nome}. Na próxima primavera eu vou, e volto antes de as abóboras ficarem gordas. Enquanto isso, estou olhando tudo em dobro.', chose(ChoiceId.CITY_LETTER, 'go')),
    said('Mandei o “não”, com o desenho da minha janela. A professora respondeu pedindo outro. Acho que virei aluna por correspondência!', chose(ChoiceId.CITY_LETTER, 'stay')),
    said('Ontem fui ver a tarde sem levar as tintas. Cheguei em casa e não pintei nada. Foi o quadro de que eu mais gostei.', { heard: [ChapterId.JASMIM_SIX] }),
    said('Plantei uma flor numa fenda das ruínas. O Nilo catalogou: “uma flor, viva”. Fiquei toda boba.', { heard: [ChapterId.JASMIM_COLOR] }),
  ]),
  [NpcId.NILO]: Object.freeze([
    said('Levantei a coluna, {nome}! No dia seguinte varri a praça. No outro, sentei. A obra acabou, e eu continuo aqui, com vontade de começar outra coisa.', chose(ChoiceId.LAST_COLUMN, 'raise')),
    said('A coluna doze continua em repouso. O passarinho do ninho aprendeu a voar ontem. Se eu tivesse levantado a coluna, ele teria perdido a casa.', chose(ChoiceId.LAST_COLUMN, 'rest')),
    said('Um jantar! Duzentos pratos e uma mesa só! Eu e a Celina estávamos errados, e estamos muito felizes com isso!', after(QuestId.VERSIONS)),
    said('O Breu viu o sol nascer! Ficou de costas metade do tempo, disse que era barulhento e perguntou se amanhã tem de novo.', chose(ChoiceId.DAYLIGHT, 'morning')),
  ]),
  [NpcId.CORA]: Object.freeze([
    said('Fui até onde a água muda de cor e voltei para o almoço. O Pingo remou em círculos, com muita convicção.', chose(ChoiceId.THIRD_SEAT, 'sail')),
    said('Pintei o barco de azul. Continua na areia, mas agora parece que está ali porque quer. Nós dois, aliás.', chose(ChoiceId.THIRD_SEAT, 'shore')),
    said('Voltei a comer na mesa da Amora, {nome}. Ela ainda põe pouco sal. Quarenta anos de saudade, e a mulher põe pouco sal!', after(QuestId.TABLE)),
    said('Esta noite não fiz nada de útil do começo ao fim. Recomendo.', { heard: [ChapterId.CORA_LIGHT] }),
  ]),
  [NpcId.PINGO]: Object.freeze([
    said('Hoje contei até três e fui nadar. O monte ficou lá, direitinho. Monte não foge!', chose(ChoiceId.SHELL_COUNT, 'count')),
    said('O caranguejo dançou de novo! Dei a ele o nome de Duzentos e Dez, para não ficar com ciúme das conchas.', chose(ChoiceId.SHELL_COUNT, 'play')),
    said('A gente mandou uma carta para o OUTRO LADO DO MAR! Todo dia eu olho se já voltou. Todo dia, {nome}! Não estou nem um pouco cansado.', after(QuestId.REPLY)),
    said('Na cantina tem um banco da minha altura agora. A vovó Cora e a dona da sopa riem alto e eu ganho duas sobremesas!', after(QuestId.TABLE)),
  ]),
  [NpcId.BREU]: Object.freeze([
    said('Vi o sol nascer, {nome}. Era… passarinho cantando por todo lado. Quando voltei, nenhuma lâmpada tinha apagado. Elas me esperaram.', chose(ChoiceId.DAYLIGHT, 'morning')),
    said('Contei ao Nilo como amanhece aqui embaixo. Ele veio cheirar a pedra. Ficou um tempão. Disse que era parecido com pão.', chose(ChoiceId.DAYLIGHT, 'dark')),
    said('O Bento veio. Falou baixo. Quase. O musgo da caixinha já cresceu um pouco.', after(QuestId.BOX)),
    said('Passei a mão na parede hoje. A lanterna nova ainda solta pó. Ficou bonita, ao lado do nome dela.', chose(ChoiceId.LAST_LANTERN, 'carve')),
    said('Troquei a água da sua flor. Seu avô trocava também. A parede gosta de visita.', chose(ChoiceId.LAST_LANTERN, 'flower')),
  ]),
});
