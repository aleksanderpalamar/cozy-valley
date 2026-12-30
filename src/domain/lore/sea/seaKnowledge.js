import { NpcId } from '../../npcs.js';
import { FactId } from '../factIds.js';
import { Stance, knows } from '../stance.js';

const { WITNESS, BELIEVES, DOUBTS } = Stance;

export const SEA_KNOWLEDGE = Object.freeze({
  [NpcId.BENTO]: Object.freeze({
    [FactId.SUNKEN_FERRY]: knows(BELIEVES, 'O barco da cheia! Foi uma tempestade, todo mundo sabe. Meu avô contava com a mão assim, ó, fazendo a onda. Derrubava sempre o mesmo copo.'),
  }),
  [NpcId.TICO]: Object.freeze({
    [FactId.SUNKEN_FERRY]: knows(BELIEVES, 'Um barco no fundo do mar é o MELHOR endereço que existe! Se alguém mora lá, eu entrego. Só preciso de um envelope que não molhe.'),
  }),
  [NpcId.CELINA]: Object.freeze({
    [FactId.SEA_MARKS]: knows(DOUBTS, 'Dois sinais, sete pedras, nenhuma data. Parecem com os da terra, mas parecer não é prova. Anote qual sinal está em cada lugar. É assim que se começa.'),
  }),
  [NpcId.NILO]: Object.freeze({
    [FactId.SEA_MARKS]: knows(BELIEVES, 'Pedra em pé no fundo do mar! Ou carregaram até lá, ou o mar é que subiu nela. As duas respostas me tiram o sono. Eu acho que são mais velhas do que qualquer barco.'),
  }),
  [NpcId.CORA]: Object.freeze({
    [FactId.SEA_MARKS]: knows(WITNESS, 'Conheço todas. Meu pai achava a praia por elas, em dia de névoa: telhadinho, siga; galho aberto, pare e espere. Funciona. Se foi para isso que fizeram, já não sei.'),
    [FactId.SUNKEN_FERRY]: knows(BELIEVES, 'É o barco da minha avó. Eu passo por cima e tiro o chapéu. O mar tomou, diziam em casa. Quando você for lá embaixo, olhe com calma. Depois me conte.'),
  }),
  [NpcId.PINGO]: Object.freeze({
    [FactId.SEA_MARKS]: knows(BELIEVES, 'São as placas da rua dos peixes. Peixe também se perde. Eu já vi um dar a volta três vezes.'),
  }),
});
