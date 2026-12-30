import { CaseId, EvidenceId, SketchId } from '../../inquiry/inquiryIds.js';
import { ClueId } from '../../legends/legendIds.js';
import { LessonId } from '../../library/libraryIds.js';
import { NpcId } from '../../npcs.js';
import { Prop } from '../../props.js';
import { RegionId } from '../../regionIds.js';
import { DayPeriod } from '../../time/dayPeriod.js';
import { alreadySeen, heardFrom, inside, readInBook, recorded, seen } from './describeInquiry.js';

const { RIVER } = CaseId;
const SONG = Object.freeze([SketchId.LOW_NOTE, SketchId.HIGH_NOTE, SketchId.MIDDLE_NOTE]);
const DURING = Object.freeze({ investigating: [RIVER] });

export const RIVER_EVIDENCE = Object.freeze({
  [EvidenceId.THREE_NOTES]: seen(RIVER, RegionId.ROAD, [41, 12], {
    isOpening: true,
    title: 'Três notas na água',
    when: { fromDay: 2, periods: [DayPeriod.DUSK, DayPeriod.NIGHT] },
    caption: 'Três notas vêm da ponte, e a água faz três rodas.',
    text: 'Ao anoitecer, três notas vêm da ponte: uma grossa, uma fina e uma do meio. Na água, cada nota faz uma roda: grande, pequena, média. Depois, silêncio. E de novo.',
    context: 'Margem do rio, ao anoitecer',
    sketches: SONG,
    relatedIds: [EvidenceId.HANGING_REEDS, EvidenceId.JASMIM_SONG],
  }),
  [EvidenceId.HANGING_REEDS]: seen(RIVER, RegionId.ROAD, [40, 16], {
    title: 'Taquaras penduradas',
    when: { fromDay: 2 },
    caption: 'Alguma coisa balança pendurada na beira da ponte.',
    text: 'Três taquaras penduradas na ponte: uma comprida, uma média, uma curta. O vento assobia nelas. A corda é velha. Numa taquara há letras a canivete, e a letra é do seu avô: “para quem volta no escuro”.',
    context: 'Ponte da estrada',
    sketches: [SketchId.LONG_REED, SketchId.MIDDLE_REED, SketchId.SHORT_REED],
    relatedIds: [EvidenceId.THREE_NOTES, EvidenceId.CORA_SIGNALS],
  }),
  [EvidenceId.FERRY_LOG]: recorded(RIVER, RegionId.POST_OFFICE, [24, 14], {
    title: 'Livro da balsa',
    host: inside(Prop.PARCELS, 'Caixas do arquivo'),
    caption: 'No fundo de uma caixa há um livro inchado de chuva.',
    text: 'De antes da ponte: “À noite, três sinais de taquara. Um diz margem firme, pode encostar. Um diz água calma, pode sair. Um diz água cheia, espere.” Os três estão desenhados, mas a chuva apagou qual é qual.',
    context: 'Correio, caixa de papéis antigos',
    relatedIds: [EvidenceId.CORA_SIGNALS],
  }),
  [EvidenceId.JASMIM_SONG]: heardFrom(RIVER, NpcId.JASMIM, RegionId.VILLAGE, {
    title: 'O canto pintado',
    when: { fromDay: 2 },
    text: 'Tentei pintar o canto da ponte. Ficou assim: uma roda grande, uma pequena, uma média. É sempre no fim da tarde, quando venta, e na mesma ordem. Eu acho que é o rio. O Tico jura que é alguém.',
    context: 'Jasmim, mostrando uma tela',
    sketches: SONG,
    relatedIds: [EvidenceId.THREE_NOTES, EvidenceId.TICO_SONG],
  }),
  [EvidenceId.TICO_SONG]: heardFrom(RIVER, NpcId.TICO, RegionId.VILLAGE, {
    title: 'A noite sem vento',
    when: DURING,
    text: 'Eu ouvi a Iara, sim! Passei na ponte numa noite paradinha, sem uma folha se mexendo, e cantaram. Não eram três notas, era uma música inteira! Eu não fiquei para o final. Eu estava… treinando corrida.',
    context: 'Tico, sobre uma noite parada',
    relatedIds: [EvidenceId.JASMIM_SONG, EvidenceId.IARA_CHAPTER],
  }),
  [EvidenceId.CORA_SIGNALS]: heardFrom(RIVER, NpcId.CORA, RegionId.BEACH, {
    title: 'A lição do avô barqueiro',
    when: DURING,
    text: 'Meu avô me ensinou com três taquaras: quanto mais comprida, mais grossa a voz. Sinal de margem começa grosso, porque terra fala grosso. E sinal de esperar termina na mesma voz em que começou, para ninguém esquecer.',
    context: 'Cora, lembrando do avô barqueiro',
    relatedIds: [EvidenceId.FERRY_LOG, EvidenceId.HANGING_REEDS],
  }),
  [EvidenceId.SOUND_CHAPTER]: readInBook(RIVER, LessonId.WATER_SOUNDS, {
    title: 'O som na beira d’água',
    text: 'O livro diz que, à noitinha, o som corre mais longe por cima da água. E que tubo comprido faz voz grossa, tubo curto faz voz fina.',
    context: 'Livro “Sinais do caminho”',
  }),
  [EvidenceId.IARA_CHAPTER]: readInBook(RIVER, LessonId.IARA_TALES, {
    title: 'A Iara dos livros',
    text: 'Os livros contam que a Iara mudou muito: histórias de rio encontraram histórias de mar. Se você perguntar a três pessoas, talvez ouça quatro respostas.',
    context: 'Estante de folclore',
  }),
  [EvidenceId.WET_PRINTS]: alreadySeen(RIVER, ClueId.WET_FOOTPRINTS, RegionId.ROAD, {
    title: 'O pente de concha',
    text: 'Pegadas de água dão uma volta na pedra e voltam para o rio. Ao lado, um pente de concha. Taquara nenhuma usa pente.',
    context: 'Margem do rio, de dia',
  }),
});
