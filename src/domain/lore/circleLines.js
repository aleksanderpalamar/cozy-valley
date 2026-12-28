import { NpcId } from '../npcs.js';

const SECOND_DAY = 2;

const lines = (...texts) =>
  Object.freeze(texts.map((text) => Object.freeze({ text, when: { fromDay: SECOND_DAY } })));

export const CIRCLE_LINES = Object.freeze({
  [NpcId.BENTO]: lines(
    'Perguntaram de quem era aquele nabo bonito. Eu disse: “é {dela}!”, e apontei para o lado da fazenda. Vendi dois só no orgulho.',
  ),
  [NpcId.AMORA]: lines(
    'Hoje coloquei um prato a mais na mesa e pensei: {nome} vem. Seu avô fazia assim comigo. Carinho também é arrumar o lugar antes.',
    'A quem chega eu pergunto duas coisas: o nome e se come coentro. O resto a pessoa conta quando quiser.',
  ),
  [NpcId.TICO]: lines(
    'O clube já tem três nomes na lista: Tico, Pingo e {nome}. Deixei espaço embaixo, porque sempre chega mais alguém.',
  ),
  [NpcId.CELINA]: lines(
    'No livro de registro do vale, cada pessoa escreve o próprio nome. Já voltaram três para mudar o que tinham escrito. Por isso eu deixo a margem larga.',
  ),
  [NpcId.JASMIM]: lines(
    'Pintei a praça ontem e coloquei uma mochila no meio. Perguntaram de quem era. “É {dela}”, eu disse, e todo mundo reconheceu.',
  ),
  [NpcId.NILO]: lines(
    'Achei uma lista de nomes na pedra, {nome}. Um deles foi alisado e gravado de novo, diferente, com mais capricho. Alguém pediu, e alguém parou o que fazia para atender. É assim que se faz uma cidade.',
  ),
  [NpcId.CORA]: lines(
    'Conheci um barco que mudou de nome duas vezes. Navegava igual, só que mais contente. O mar nunca reclamou, {nome}.',
  ),
  [NpcId.PINGO]: lines(
    'A vovó perguntou de quem era a pegada na areia. Eu falei: “é {dela}!”. Eu conheço pegada.',
  ),
  [NpcId.BREU]: lines(
    'As lâmpadas cochicham quando você vem. “É {nome}”, elas dizem. Eu peço silêncio. Elas só fingem.',
  ),
});
