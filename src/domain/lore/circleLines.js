import { NpcId } from '../npcs.js';

const SECOND_DAY = 2;

const lines = (...texts) =>
  Object.freeze(texts.map((text) => Object.freeze({ text, when: { fromDay: SECOND_DAY } })));

export const CIRCLE_LINES = Object.freeze({
  [NpcId.BENTO]: lines(
    'Perguntaram de quem era aquele nabo bonito. Eu disse: “é de {nome}!”, e apontei para o lado da fazenda. Vendi dois só no orgulho.',
  ),
  [NpcId.AMORA]: lines(
    'Hoje coloquei um prato a mais na mesa e pensei: {nome} vem. Seu avô fazia assim comigo. Carinho também é arrumar o lugar antes.',
    'A quem chega eu pergunto duas coisas: o nome e se come coentro. O resto a panela resolve.',
  ),
  [NpcId.TICO]: lines(
    'O clube já tem três nomes na lista: Tico, Pingo e {nome}. Deixei espaço embaixo, porque sempre chega mais alguém.',
  ),
  [NpcId.CELINA]: lines(
    'No livro de registro do vale, cada pessoa escreve o próprio nome. A letra conta quem estava com pressa. Por isso eu deixo a margem larga.',
  ),
  [NpcId.JASMIM]: lines(
    'Pintei a praça ontem e coloquei uma mochila no meio. Perguntaram de quem era. “É de {nome}”, eu disse, e todo mundo reconheceu.',
  ),
  [NpcId.NILO]: lines(
    'Achei uma lista de nomes na pedra, {nome}. Um deles está gravado mais fundo do que os outros. Alguém parou o que fazia para caprichar no nome de um vizinho. É assim que se faz uma cidade.',
  ),
  [NpcId.CORA]: lines(
    'Conheci um barco que saía cedo e voltava sempre com um peixe só. Era o mais contente do cais. O mar nunca reclamou, {nome}.',
  ),
  [NpcId.PINGO]: lines(
    'A vovó perguntou de quem era a pegada na areia. Eu falei: “é de {nome}!”. Eu conheço pegada.',
  ),
  [NpcId.BREU]: lines(
    'As lâmpadas cochicham quando você vem. “É {nome}”, elas dizem. Eu peço silêncio. Elas só fingem.',
  ),
});
