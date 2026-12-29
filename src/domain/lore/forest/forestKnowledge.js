import { NpcId } from '../../npcs.js';
import { FactId } from '../factIds.js';
import { Stance, knows } from '../stance.js';

const { WITNESS, BELIEVES, DOUBTS } = Stance;

export const FOREST_KNOWLEDGE = Object.freeze({
  [NpcId.BENTO]: Object.freeze({
    [FactId.REST_PATH]: knows(BELIEVES, 'Uma calçada no meio da mata! Meu bisavô dizia que feira boa é a que já tem caminho pronto. Vai ver que vendiam pinhão. Vai ver que davam desconto!'),
  }),
  [NpcId.AMORA]: Object.freeze({
    [FactId.REST_HEARTH]: knows(BELIEVES, 'Casca de pinhão na cinza? Então fizeram sapecada: a gente põe o pinhão embaixo das grimpas secas, toca fogo e espera. Fica preto por fora e doce por dentro. Quem cozinha assim cozinha para muita gente.'),
    [FactId.OLD_IMBUIA]: knows(WITNESS, 'Fui uma vez, mocinha, ver essa árvore. Levei lanche para uma pessoa. Achei falta de educação e dividi com ela. As formigas gostaram.'),
  }),
  [NpcId.TICO]: Object.freeze({
    [FactId.STONE_RING]: knows(BELIEVES, 'É um relógio GIGANTE! Eu falei que podia ser relógio! Fiquei no meio da roda, de braço aberto, e deu… hora do almoço. Funciona!'),
    [FactId.OLD_IMBUIA]: knows(WITNESS, 'Eu coube no oco! Inteiro! Lá dentro a minha voz fica velha. Falei “bom dia” e pareceu meu tataravô respondendo.'),
  }),
  [NpcId.CELINA]: Object.freeze({
    [FactId.REST_PATH]: knows(DOUBTS, 'Um caminho sem mapa e sem nome de autor. Posso dizer que existiu, porque se pisa nele. Quem fez, não sei. Prefiro escrever “não sei” a escrever bonito.'),
    [FactId.STONE_RING]: knows(DOUBTS, 'Relógio, altar, curral, mesa. Já anotei quatro palpites para a roda. Ainda não perguntei às pedras o que a luz faz com elas. É por aí que eu começaria.'),
  }),
  [NpcId.JASMIM]: Object.freeze({
    [FactId.OLD_IMBUIA]: knows(WITNESS, 'Precisei de cinco verdes para pintar a imbuia. O quinto só aparece depois da chuva. Fiquei esperando debaixo dela, e ela não me deixou molhar.'),
  }),
  [NpcId.NILO]: Object.freeze({
    [FactId.REST_PATH]: knows(WITNESS, 'Tropecei nela! Literalmente! Caí de joelhos numa pedra encaixada. Encaixe seco, sem barro, melhor que o de Alto-Lume. Pedi desculpa e licença, nessa ordem.'),
    [FactId.STONE_RING]: knows(BELIEVES, 'Aquilo não segura teto nenhum. Fiz a conta três vezes. Quem levanta cinco pedras que não seguram nada quer marcar alguma coisa. Uma pessoa. Um dia. Uma sombra!'),
    [FactId.REST_HEARTH]: knows(WITNESS, 'O fogão do Pouso Velho tem camadas de cinza. Gente que não se conheceu cozinhou no mesmo lugar. Eu acho isso a coisa mais bonita da engenharia.'),
  }),
  [NpcId.CORA]: Object.freeze({
    [FactId.REST_PATH]: knows(BELIEVES, 'Os antigos do rio falavam de gente que vinha da serra a pé, trocava pinhão por sal e voltava. Um dia não vieram mais. Ninguém contou por quê. Nem todo mundo se despede de barqueiro.'),
  }),
  [NpcId.PINGO]: Object.freeze({
    [FactId.STONE_RING]: knows(BELIEVES, 'Cinco pedras. Uma é a mãe, uma é o pai, uma é a vovó, uma é o filho e a outra veio visitar. É óbvio.'),
  }),
  [NpcId.BREU]: Object.freeze({
    [FactId.OLD_IMBUIA]: knows(WITNESS, 'Conheço. Passo por lá. Não se corta uma árvore dessas. Também não se passa por ela sem cumprimentar.'),
    [FactId.REST_HEARTH]: knows(BELIEVES, 'Fogo bem apagado, aquele. Terra por cima, pedra em volta. Quem saiu não estava com pressa.'),
  }),
});
