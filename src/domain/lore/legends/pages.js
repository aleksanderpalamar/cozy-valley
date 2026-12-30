import { ClueId, LegendId, Manifestation } from '../../legends/legendIds.js';
import { RegionId } from '../../regionIds.js';
import { clue, spot } from './describeLegend.js';

const page = (details) => clue({ ...details, isPage: true });

export const PAGES = Object.freeze({
  [ClueId.FIRST_PAGE]: page({
    label: 'Folha presa na cerca',
    place: spot(RegionId.FARM, 27, 14),
    lift: 14,
    when: { fromDay: 2 },
    manifestation: Manifestation.PAPER,
    caption: 'Uma folha de caderno bate as pontas na cerca da horta.',
    text: 'A letra é do seu avô. “Caderno número quinze. Neste não entra conta. Só causo: quem me contou, onde foi e o que eu não entendi. Cada folha fica no lugar da sua história. Causo guardado em gaveta não passeia.”',
  }),
  [ClueId.WIND_PAGE]: page({
    label: 'Folha do vento',
    legendIds: [LegendId.SACI],
    text: '“Quem contou: o carteiro velho. Onde: aqui, no capim. O vento pegou o meu chapéu e devolveu do avesso. Ri até sentar. Fazia anos que ninguém pregava uma peça em mim. Não entendi: como ele sabia que eu precisava?”',
  }),
  [ClueId.EMBER_PAGE]: page({
    label: 'Folha da brasa',
    legendIds: [LegendId.BOITATA],
    text: '“Quem contou: ninguém, eu vi. Uma luz baixa no capim, dando voltas. Fiquei quieto até ela passar. De manhã achei a brasa que eu tinha esquecido acesa. Não entendi: quem avisou quem?”',
  }),
  [ClueId.RIVER_PAGE]: page({
    label: 'Folha do rio',
    legendIds: [LegendId.IARA],
    text: '“Quem contou: a Cora, duas vezes, de dois jeitos. Onde: na beira do rio. Ouvi cantar. Podia ser água na pedra. Não cheguei perto e não fui embora. Não entendi: por que dá saudade de uma música que nunca ouvi?”',
  }),
  [ClueId.ROAD_PAGE]: page({
    label: 'Folha da estrada',
    legendIds: [LegendId.MULA],
    text: '“Quem contou: o pai do Bento, falando baixo. Onde: na estrada, de noite. Passaram cascos, e não passou ninguém. Abri caminho. Não entendi: todo mundo conta do que ela é culpada. Por que ninguém conta o nome dela?”',
  }),
  [ClueId.STONE_PAGE]: page({
    label: 'Folha da terra seca',
    legendIds: [LegendId.CORPO_SECO],
    text: '“Quem contou: o Breu, depois de muito silêncio. Onde: no canto em que nada nasce. Prometi voltar e plantar alguma coisa. Se você achou esta folha antes, é que eu me atrasei. Não entendi: quem fica esperando sabe que alguém pretende voltar?”',
  }),
});

export const EMPTY_COVER_TEXT =
  'Só a capa, com um “15” a lápis. As folhas não estão aqui. Por dentro ele escreveu: “Foram passear. Cada uma ficou no lugar da sua história.” De um dia para o outro, o vento do vale costuma prender papel em cerca. A da horta fica logo ali fora.';

export const LAST_PAGE_TEXT =
  'As seis folhas encaixam de volta no caderno. Na contracapa, a última anotação: “Perguntam aonde eu vou de noite. Vou ouvir. Se um dia eu demorar, não ponham a culpa no mato, que ele sempre me devolveu.” Embaixo há espaço em branco e um lápis, com ponta feita.';
