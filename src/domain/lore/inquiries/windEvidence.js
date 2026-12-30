import { CaseId, EvidenceId, SketchId } from '../../inquiry/inquiryIds.js';
import { ClueId } from '../../legends/legendIds.js';
import { LessonId } from '../../library/libraryIds.js';
import { NpcId } from '../../npcs.js';
import { Prop } from '../../props.js';
import { RegionId } from '../../regionIds.js';
import { DayPeriod } from '../../time/dayPeriod.js';
import { alreadySeen, heardFrom, inside, readInBook, seen } from './describeInquiry.js';

const { WIND } = CaseId;
const SECOND_DAY = Object.freeze({ fromDay: 2 });
const DURING = Object.freeze({ investigating: [WIND] });

export const WIND_EVIDENCE = Object.freeze({
  [EvidenceId.CANTINA_CLOTH]: seen(WIND, RegionId.ROAD, [8, 12], {
    isOpening: true,
    title: 'Pano no capim',
    isTakeable: true,
    when: SECOND_DAY,
    caption: 'Um pano branco balança no capim da estrada.',
    text: 'Um pano de prato enganchado no capim, com uma amora bordada no canto: é da cantina. Está leve e seco. As pontas balançam todas para o lado da fazenda.',
    context: 'Beira da estrada, entre a ponte e a fazenda',
    sketches: [SketchId.CLOTH],
    relatedIds: [EvidenceId.LOST_CARD, EvidenceId.TREE_RIBBON],
  }),
  [EvidenceId.LOST_CARD]: seen(WIND, RegionId.FARM, [43, 18], {
    title: 'Cartão fora do caminho',
    host: inside(Prop.SIGN, 'Placa da entrada'),
    isTakeable: true,
    when: SECOND_DAY,
    caption: 'Um papel colorido está preso atrás da placa.',
    text: 'Um cartão-postal, fino como uma folha. O endereço é da vila, então ele passou do ponto. Um cantinho está amassado: chegou rolando, de cambalhota em cambalhota.',
    context: 'Entrada da fazenda',
    sketches: [SketchId.CARD],
    relatedIds: [EvidenceId.CANTINA_CLOTH, EvidenceId.TICO_CARD],
  }),
  [EvidenceId.POT_LID]: seen(WIND, RegionId.ROAD, [46, 11], {
    title: 'Tampa em pé',
    when: SECOND_DAY,
    caption: 'Alguma coisa de ferro brilha ao lado de uma pedra.',
    text: 'Uma tampa de panela de ferro, pesada. Ela não caiu ali: está em pé, encostada numa pedra com todo o cuidado. Em volta há pegadas pequenas, de pé descalço. Embaixo da alça, uma conchinha.',
    context: 'Beira da estrada, entre a vila e a ponte',
    sketches: [SketchId.LID, SketchId.FOOTPRINT, SketchId.SHELL],
    relatedIds: [EvidenceId.BENTO_LID, EvidenceId.PINGO_SECRET],
  }),
  [EvidenceId.TREE_RIBBON]: seen(WIND, RegionId.ROAD, [28, 10], {
    lift: 20,
    title: 'Fita no galho',
    when: { ...SECOND_DAY, periods: [DayPeriod.AFTERNOON, DayPeriod.DUSK] },
    caption: 'Uma fita se estica no vento da tarde.',
    text: 'Alguém amarrou uma fita num galho. À tarde ela se estica toda para o lado da fazenda e não muda de ideia. Do outro lado, a ponta desfiada mostra de onde o vento vem: da ponte.',
    context: 'Estrada, à tarde',
    sketches: [SketchId.RIBBON],
    relatedIds: [EvidenceId.NILO_WIND, EvidenceId.CANTINA_CLOTH],
  }),
  [EvidenceId.BENTO_LID]: heardFrom(WIND, NpcId.BENTO, RegionId.VILLAGE, {
    title: 'A tampa sumida',
    when: SECOND_DAY,
    text: 'Sumiu a tampa da minha panela de amendoim! Panela de FERRO. Foi à tarde, com aquele vento. Eu digo que foi o Saci. Quem mais leva uma tampa e deixa a panela? E eu vi passar voando um pano da cantina.',
    context: 'Bento, na barraca',
    relatedIds: [EvidenceId.POT_LID, EvidenceId.SACI_CHAPTER],
  }),
  [EvidenceId.TICO_CARD]: heardFrom(WIND, NpcId.TICO, RegionId.VILLAGE, {
    title: 'O cartão fujão',
    when: DURING,
    text: 'Um cartão fugiu da minha bolsa na praça! Passou por cima da ponte antes de mim, e eu corri até perder o fôlego. Foi de tarde. De manhã nada me foge. De manhã o lento sou eu.',
    context: 'Tico, sobre uma tarde de vento',
    relatedIds: [EvidenceId.LOST_CARD, EvidenceId.NILO_WIND],
  }),
  [EvidenceId.NILO_WIND]: heardFrom(WIND, NpcId.NILO, RegionId.RUINS, {
    title: 'O vento do quadro',
    when: DURING,
    text: 'Eu anoto o vento no quadro todo dia! De manhã ele descansa. À tarde sai da vila, atravessa a ponte e vai bater lá na sua fazenda. É o morador mais pontual do vale. Eu tenho inveja.',
    context: 'Nilo, que escreve o quadro do tempo',
    relatedIds: [EvidenceId.TREE_RIBBON, EvidenceId.TICO_CARD],
  }),
  [EvidenceId.PINGO_SECRET]: heardFrom(WIND, NpcId.PINGO, RegionId.BEACH, {
    title: 'Coisa pesada no caminho',
    when: DURING,
    text: 'Sabe o que eu sei? Coisa pesada no meio do caminho machuca o pé. Eu machuquei o meu! Aí, se alguém tirasse dali, era uma pessoa legal, né? Não estou falando de ninguém. Olha, um siri!',
    context: 'Pingo, mudando de assunto',
    relatedIds: [EvidenceId.POT_LID],
  }),
  [EvidenceId.WIND_CHAPTER]: readInBook(WIND, LessonId.WIND_SIGNS, {
    title: 'O que o vento carrega',
    text: 'O livro conta que o chão quente empurra o ar para cima, e às vezes ele sobe girando. Um vento assim carrega folha, papel e pano. Coisa pesada, ele não consegue levantar.',
    context: 'Livro “Sinais do caminho”',
  }),
  [EvidenceId.SACI_CHAPTER]: readInBook(WIND, LessonId.SACI_TALES, {
    title: 'O Saci dos livros',
    text: 'Nos livros, o Saci anda no redemoinho, dá nós e esconde coisas pequenas. Cada lugar conta de um jeito, e nenhum deles prova que ele existe ou que não existe.',
    context: 'Estante de folclore',
  }),
  [EvidenceId.KNOTTED_STRING]: alreadySeen(WIND, ClueId.KNOTTED_STRING, RegionId.ROAD, {
    title: 'Dezessete nós',
    text: 'O barbante do galho baixo, com dezessete nós bem-feitos. Ninguém no vale diz que foi quem deu.',
    context: 'Estrada, na beira da mata',
  }),
});
