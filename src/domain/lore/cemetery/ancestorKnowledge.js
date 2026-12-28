import { NpcId } from '../../npcs.js';
import { FactId } from '../factIds.js';
import { Stance, knows } from '../stance.js';

const { WITNESS, BELIEVES, DOUBTS } = Stance;

export const ANCESTOR_KNOWLEDGE = Object.freeze({
  [NpcId.BENTO]: Object.freeze({
    [FactId.MEMORY_GARDEN]: knows(WITNESS, 'Subo pouco. Digo que é a ladeira. Não é a ladeira. Eu fico com vontade de contar as vendas da semana para eles e me sinto bobo.'),
    [FactId.ROPE_HOUSE]: knows(WITNESS, 'O Firmino, meu avô! Contava história com a mão no peito e a voz lá em cima. A vó Eulália, mãe dele, esperava acabar e dizia: “agora conte como foi”. Ele contava de novo, mais curto.'),
    [FactId.FIRST_HOUSES]: knows(BELIEVES, 'A corda era nossa! Tenho um pedaço dela na gaveta do troco. Não serve para nada e não está à venda. É a única coisa daqui que não está.'),
    [FactId.OAR_STONE]: knows(BELIEVES, 'O remo na pedra do meu bisavô? Eu perguntei. Meu pai mudou de assunto e me mandou contar batata. Contei. Deu cento e doze.'),
    [FactId.SCALE_STONE]: knows(BELIEVES, 'Uma balança de feira na pedra de uma barqueira… A da minha família sumiu do inventário no Ano 61. Está escrito: “dada”. Aqui em casa ninguém dava balança!'),
  }),
  [NpcId.AMORA]: Object.freeze({
    [FactId.MEMORY_GARDEN]: knows(WITNESS, 'Vou lá quando a panela deixa. Tem gente que fala, tem gente que reza, tem gente que só arruma as flores. Eu conto o cardápio da semana. Cada um sabe da sua saudade.'),
    [FactId.POT_HOUSE]: knows(WITNESS, 'A colher da pedra é igual à minha. Na verdade, a minha é que é igual. Minha mãe remendava avental na mesa, minha avó mexia o feijão, e eu achava que o mundo inteiro cheirava assim.'),
    [FactId.FIRST_HOUSES]: knows(WITNESS, 'A panela do mural é da minha avó. Ela dizia que não colocou sinal na porta para mostrar quem morava ali. Colocou para mostrar o que tinha pronto.'),
    [FactId.GARDENER]: knows(WITNESS, 'A Otília trocava muda por prato de sopa. Eu saía ganhando e avisava. Ela dizia: “espere trinta anos e veja quem ganhou”. Esperei. A sombra é uma beleza.'),
    [FactId.MIDWIFE]: knows(BELIEVES, 'A Rosalina? Dizem que tinha a mão quente e o passo curto. Minha mãe baixava a voz quando dizia o nome dela, do jeito que se baixa o fogo.'),
  }),
  [NpcId.TICO]: Object.freeze({
    [FactId.SEED_TRAVELER]: knows(BELIEVES, 'Uma pessoa que ninguém conhecia, e a gente ainda fala dela! Só por causa de umas sementes. Agora eu ando com um caroço no bolso. É de manga. Nunca se sabe.'),
    [FactId.MEMORY_GARDEN]: knows(BELIEVES, 'Tem um carteiro lá em cima! O Honorato! Eu li a pedra e fiz continência. Depois olhei para os lados. Depois fiz de novo.'),
    [FactId.STANDING_STONE]: knows(BELIEVES, 'É a ponta de uma pedra GIGANTE enterrada. Ou um relógio. Ou os dois! Ninguém deixa cavar para ver. Eu também não ia deixar, é o lugar deles.'),
    [FactId.WOODWORKER]: knows(WITNESS, 'A bancada onde eu separo as cartas é dele! Tem um A riscado embaixo. Descobri deitado no chão. Não pergunte por que eu estava deitado no chão.'),
    [FactId.ROPE_HOUSE]: knows(BELIEVES, 'O Firmino contava que uma abóbora desceu o rio com um galo em cima. O galo cantava as paradas! Todo mundo sabe que é mentira. Todo mundo pede de novo.'),
  }),
  [NpcId.CELINA]: Object.freeze({
    [FactId.FIRST_HOUSES]: knows(BELIEVES, 'Tenho os sinais das casas copiados no livro “Nomes que ficaram”. O pedaço liso do mural não é falta de cuidado. É a parte mais exata: reconhece que não sabe tudo.'),
    [FactId.SEED_TRAVELER]: knows(BELIEVES, 'O registro diz “pessoa de fora, sem nome informado”. Procurei nas cartas do Ano 19 inteiro. Nada. Há fichas que a gente guarda abertas, e está bem.'),
    [FactId.STANDING_STONE]: knows(DOUBTS, 'Cada um tem uma teoria sobre aquela pedra, e nenhuma tem data. A placa é o melhor texto da vila: duas palavras, nenhum erro. “Já estava.”'),
    [FactId.GARDENER]: knows(WITNESS, 'A Otília devolvia livro com folha seca dentro. Era contra o regulamento. Guardei todas. Cada folha está na página de que ela gostou.'),
    [FactId.MIDWIFE]: knows(BELIEVES, 'Metade dos registros antigos começa com a letra dela. Pequena, inclinada, sem ponto final. Acho que ela sempre estava sendo chamada para outra casa.'),
  }),
  [NpcId.JASMIM]: Object.freeze({
    [FactId.GARDENER]: knows(WITNESS, 'Foi ela que me ensinou a molhar o pé da planta, e não a flor. Eu era pequena e perguntei para que plantar árvore, se demora tanto. Ela me deu o regador. Só isso. Ainda é o meu.'),
    [FactId.SEED_TRAVELER]: knows(BELIEVES, 'Penso nessa pessoa quando pinto amarelo. Ela não viu a árvore. Será que imaginou? Eu ponho um pouco de laranja na sombra, para o caso de ela ter imaginado assim.'),
    [FactId.POT_HOUSE]: knows(BELIEVES, 'A mãe da tia Amora costurava com linha colorida por dentro, onde ninguém via. Achei num avental velho. Chorei um pouco, e foi um choro bom.'),
    [FactId.STONE_CHAIR]: knows(WITNESS, 'Eu ponho uma flor no assento de vez em quando. Cadeira vazia pode ser triste ou pode ser um convite. Depende da hora em que eu passo.'),
  }),
  [NpcId.NILO]: Object.freeze({
    [FactId.STANDING_STONE]: knows(BELIEVES, 'Bati na pedra em pé com o nó do dedo, pedindo licença. Não é a pedra de Alto-Lume, isso eu garanto. Então de quem é? Dormi mal três noites, de tão contente!'),
    [FactId.MEMORY_GARDEN]: knows(WITNESS, 'De vez em quando subo e ajeito um muro, um degrau. Pedra de cemitério não se troca por uma nova. A gente escora, limpa e deixa a idade dela em paz.'),
    [FactId.STONE_CHAIR]: knows(WITNESS, 'Cadeira de pedra é um trabalho danado! E olhe o assento: está gasto. Cadeira que ninguém usa não fica assim. Alguém senta. Eu, não. Quer dizer. Uma vez.'),
    [FactId.WOODWORKER]: knows(BELIEVES, 'Já abri uma porta do Anacleto para consertar. Fechei de novo. Não tinha o que consertar. Mais de cinquenta anos, e nem rangia!'),
  }),
  [NpcId.CORA]: Object.freeze({
    [FactId.MEMORY_GARDEN]: knows(WITNESS, 'Você procurou o nome do seu avô lá em cima, não foi? Não está. Ninguém daqui sabe o que o caminho fez com ele, e ninguém vai escrever numa pedra o que não sabe.'),
    [FactId.OAR_HOUSE]: knows(WITNESS, 'Refaço o nó da pedra do meu pai uma vez por estação. Ele ia rir: “filha, eu não vou a lugar nenhum”. Eu sei. O nó é para mim.'),
    [FactId.OAR_STONE]: knows(BELIEVES, 'O remo daquela pedra é dos nossos. Conheço pelo talho no cabo. Faltava um na parede da minha avó. Ela dizia que tinha emprestado.'),
    [FactId.SCALE_STONE]: knows(DOUBTS, 'Balança? Minha avó dizia que o rio não aceita peso errado. Pode ser isso. Não acho que seja só isso.'),
  }),
  [NpcId.PINGO]: Object.freeze({
    [FactId.OAR_HOUSE]: knows(BELIEVES, 'A minha tataravó atravessava TODO MUNDO! E sabia voltar! Eu deixei uma concha lá. Das boas. A vovó Cora disse que podia.'),
    [FactId.FIRST_HOUSES]: knows(BELIEVES, 'O remo é da minha família! No pedaço liso eu quase escrevi “Pingo”. Aí a vovó Cora falou que ainda falta muito. Ainda bem.'),
    [FactId.SHARED_BENCH]: knows(BELIEVES, 'Z e D! Já pensei em Zebra e Dado. A vovó Cora disse que não. Mas ficou olhando para o banco um tempão.'),
  }),
  [NpcId.BREU]: Object.freeze({
    [FactId.MEMORY_GARDEN]: knows(WITNESS, 'Fui uma vez, de noite. Acendi as lanterninhas que o vento tinha apagado. Não conheço ninguém ali. Fiquei até a última pegar bem. Pareceu educado.'),
    [FactId.STANDING_STONE]: knows(BELIEVES, 'Encostei a mão na pedra em pé. Estava fria de um lado e morna do outro. Alguém tinha encostado antes.'),
    [FactId.SHARED_BENCH]: knows(WITNESS, 'Sentei no meio do banco, uma noite. Não é confortável. Ele foi feito para duas pessoas, uma em cada ponta.'),
  }),
});
