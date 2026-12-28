import { NpcId } from '../npcs.js';
import { QuestId } from '../questIds.js';

export const RelationKind = Object.freeze({
  FRIENDSHIP: 'friendship',
  KINSHIP: 'kinship',
  WORK: 'work',
  DISAGREEMENT: 'disagreement',
});

const { FRIENDSHIP, KINSHIP, WORK, DISAGREEMENT } = RelationKind;
const { BENTO, AMORA, TICO, CELINA, JASMIM, NILO, CORA, PINGO, BREU } = NpcId;

const relation = (kind, [first, firstView], [second, secondView], later = null) =>
  Object.freeze({
    kind,
    later,
    between: Object.freeze([first, second]),
    views: Object.freeze({ [first]: firstView, [second]: secondView }),
  });

const changed = (questId, views) =>
  Object.freeze({ when: Object.freeze({ completed: [questId] }), views: Object.freeze(views) });

export const RELATIONS = Object.freeze([
  relation(
    KINSHIP,
    [AMORA, 'A Jasmim é minha sobrinha-neta. Queria que ela cozinhasse, mas a menina põe flor até na sopa. E não é que fica bonito?'],
    [JASMIM, 'Tia Amora me criou entre panelas. Ela finge que não gosta das flores no balcão, mas troca a água todo dia.'],
  ),
  relation(
    KINSHIP,
    [CORA, 'O Pingo é meu neto. Ele nada feito um peixe e guarda areia no bolso como se fosse ouro.'],
    [PINGO, 'A vovó Cora sabe a maré pelo cheiro! E sabe quando eu não lavei os pés, também pelo cheiro.'],
  ),
  relation(
    FRIENDSHIP,
    [AMORA, 'A Cora, seu avô e eu éramos inseparáveis. Ela acha que ele caminhou até o fim porque quis. Eu acho que alguém devia ter pedido para ele descansar. No fundo, nós duas temos saudade.'],
    [CORA, 'A Amora queria seu avô sentado, de cobertor nas pernas. Eu emprestava o barco. Discordamos disso até hoje e, mesmo assim, ela me manda sopa toda semana.'],
    changed(QuestId.TABLE, {
      [AMORA]: 'A Cora almoça comigo agora. Continuamos discordando sobre o seu avô. Mas discordar com ela na minha frente é muito melhor que concordar sozinha.',
      [CORA]: 'Almoço com a Amora. Ela ainda diz que ele devia ter descansado, e eu ainda digo que não. Aí a gente pede mais um prato por ele.',
    }),
  ),
  relation(
    DISAGREEMENT,
    [CELINA, 'O Nilo tem mãos de artista e imaginação de sobra. Para ele, tudo foi desastre. Eu peço uma prova, e ele me traz um tijolo.'],
    [NILO, 'A Celina só acredita no que está escrito. Digo a ela que pedra também se lê! Já discutimos por três luas. É a melhor parte do mês.'],
  ),
  relation(
    DISAGREEMENT,
    [BENTO, 'O Breu ainda está sentido comigo. Eu quis vender cristais da gruta em caixinhas. Achei que era uma boa ideia! Ele achou que não.'],
    [BREU, 'O Bento… quis pôr os cristais em caixinhas. Um cristal sozinho apaga em três dias. Ele não sabia. Mas também não perguntou.'],
    changed(QuestId.BOX, {
      [BENTO]: 'O Breu me deixou voltar à gruta! Ele me ensina a escutar, e eu ensino a ele o preço do nabo. Acho que saio ganhando.',
      [BREU]: 'O Bento vem às terças. Traz pão e fala baixo. Agora ele pergunta antes. Eu gosto das perguntas.',
    }),
  ),
  relation(
    WORK,
    [NILO, 'O Breu cuida das lâmpadas, eu cuido das pedras. Ele fala pouco, mas quando fala eu anoto.'],
    [BREU, 'O Nilo fala por nós dois. É bom. Quando ele para de falar é que eu me preocupo.'],
  ),
  relation(
    WORK,
    [TICO, 'A Celina me empresta mapas, e eu levo as cartas dela. Tem um atlas atrasado há… bom, vamos mudar de assunto!'],
    [CELINA, 'O Tico entrega tudo em dia, menos os meus livros. O atlas dele está quatorze meses atrasado. Eu conto.'],
  ),
  relation(
    FRIENDSHIP,
    [TICO, 'O Pingo é o vice-capitão do Clube dos Exploradores. Somos dois membros, então ele é importantíssimo.'],
    [PINGO, 'O Tico é meu melhor amigo! Ele tem medo do escuro, mas não conta para ninguém que eu contei.'],
  ),
  relation(
    FRIENDSHIP,
    [AMORA, 'O Tico passa na cantina com a desculpa da correspondência. A correspondência dele tem cheiro de bolinho.'],
    [TICO, 'A Dona Amora guarda um bolinho para mim todo dia. É salário de carteiro!'],
  ),
  relation(
    WORK,
    [BENTO, 'A Dona Amora é minha melhor freguesa e a mais difícil. Ela aperta cada rabanete e olha para mim, assim, de lado.'],
    [AMORA, 'O Bento vende coisa boa, mas eu confiro. Ele diz que só dá desconto em dia de chuva, então eu olho o céu antes de ir.'],
  ),
  relation(
    FRIENDSHIP,
    [BENTO, 'O Tico anuncia as promoções enquanto entrega as cartas. Eu pago em amendoim.'],
    [TICO, 'O Bento acha que o cogumelo do chapéu prevê chuva. Já choveu nele três vezes sem aviso!'],
  ),
  relation(
    FRIENDSHIP,
    [CELINA, 'A Jasmim pinta as capas dos livros que perderam a capa. Não é o procedimento correto. Eu adoro.'],
    [JASMIM, 'A Celina me deixa ler depois de fechar. Ela diz “cinco minutos” e apaga a luz uma hora depois.'],
  ),
  relation(
    WORK,
    [JASMIM, 'A Cora me avisa quando a lavanda-do-mar abre. Ela diz que as flores e as marés obedecem à mesma lua.'],
    [CORA, 'A Jasmim desce até a praia atrás de lavanda. Leva três flores e deixa trinta. Gosto de quem pensa em quem vem depois.'],
  ),
  relation(
    WORK,
    [CORA, 'O Breu cuida da lâmpada na saída do túnel, do lado da praia. Nunca me disse que é por minha causa. Eu nunca perguntei. A gente se entende.'],
    [BREU, 'A Cora tosse antes de entrar no túnel, para eu não levar susto. É a pessoa mais educada que conheço.'],
  ),
  relation(
    FRIENDSHIP,
    [JASMIM, 'O Nilo me avisa quando nasce flor nas ruínas. Ele chama de “visita não agendada”.'],
    [NILO, 'A Jasmim planta nas fendas das pedras. Oficialmente, sou contra. Extraoficialmente, reguei todas hoje cedo.'],
  ),
  relation(
    FRIENDSHIP,
    [PINGO, 'O Breu sabe os segredos da gruta inteira e me contou um! É que o eco responde melhor se a gente falar “por favor”.'],
    [BREU, 'O Pingo fala alto. Mas ele traz conchas e espera eu escutar até o fim. Quase ninguém espera.'],
  ),
  relation(
    FRIENDSHIP,
    [AMORA, 'O Nilo vive de pão seco e entusiasmo. Mando um pote de sopa pelo correio, e o pote volta com uma pedrinha polida de agradecimento.'],
    [NILO, 'A Dona Amora me manda sopa morro acima. Uma vez chegou ainda quente. Aquilo sim é engenharia.'],
  ),
]);

export const findRelations = (npcId) =>
  RELATIONS.filter(({ between }) => between.includes(npcId)).map(({ kind, between, views, later }) => ({
    npcId: between.find((candidate) => candidate !== npcId),
    kind,
    view: views[npcId],
    later: later && { when: later.when, view: later.views[npcId] },
  }));
