import { CaseId, EvidenceId } from '../../inquiry/inquiryIds.js';
import { LessonId } from '../../library/libraryIds.js';
import { NpcId } from '../../npcs.js';
import { Prop } from '../../props.js';
import { RegionId } from '../../regionIds.js';
import { heardFrom, inside, readInBook, recorded, seen } from './describeInquiry.js';

const { FERRY } = CaseId;
const DURING = Object.freeze({ investigating: [FERRY] });

export const FERRY_EVIDENCE = Object.freeze({
  [EvidenceId.ROUND_HOLE]: seen(FERRY, RegionId.SEA_WRECK, [20, 12], {
    isOpening: true,
    title: 'Furo redondo',
    host: inside(Prop.SUNKEN_BOAT, 'Casco do barco', 7),
    caption: 'De lado, o casco mostra um furo muito bem-feito.',
    text: 'O casco tem um furo só, redondo, com a beirada lisa de serra. Nenhuma tábua está partida. Faltam os pregos soltos, o vidro da lanterna e o breu das emendas: alguém tirou tudo antes. Na sombra de dentro, um peixe grande espia.',
    context: 'Jardim das Âncoras, barco afundado',
    relatedIds: [EvidenceId.STACKED_BALLAST, EvidenceId.FERRY_PAGE],
  }),
  [EvidenceId.STACKED_BALLAST]: seen(FERRY, RegionId.SEA_WRECK, [30, 11], {
    title: 'Pedras empilhadas',
    host: inside(Prop.BALLAST_STONES, 'Pedras em fileiras', 2),
    caption: 'De perto, as pedras formam fileiras certinhas.',
    text: 'São pedras de rio, redondas, empilhadas em fileiras como pão em prateleira. Carga que cai do barco se espalha. Esta foi arrumada. Nos vãos, de dois dedos, uma antena aparece e some.',
    context: 'Jardim das Âncoras, a leste do barco',
    relatedIds: [EvidenceId.ROUND_HOLE, EvidenceId.COILED_ROPE],
  }),
  [EvidenceId.COILED_ROPE]: seen(FERRY, RegionId.SEA_WRECK, [27, 15], {
    title: 'Corda enrolada',
    host: inside(Prop.ROPE_COIL, 'Rolo de corda'),
    caption: 'Uma corda velha está enrolada como quem vai voltar.',
    text: 'A corda está enrolada com capricho, por cima de lascas das mesmas pedras de rio. Na ponta ainda há um laço de cesto, daqueles que descem peso devagar. Quem a deixou aqui já tinha acabado o serviço.',
    context: 'Jardim das Âncoras, ao sul do barco',
    relatedIds: [EvidenceId.STACKED_BALLAST],
  }),
  [EvidenceId.LYING_JARS]: seen(FERRY, RegionId.SEA_WRECK, [35, 13], {
    title: 'Potes deitados',
    host: inside(Prop.CLAY_JAR, 'Potes de barro'),
    caption: 'Dois potes grandes descansam de boca aberta.',
    text: 'Os potes estão calçados com pedra, com a boca para o lado mais calmo da água. Na entrada de um deles há conchas vazias, e a areia foi empurrada para fora. Algum bicho usa o pote de toca.',
    context: 'Jardim das Âncoras, potes de barro',
    relatedIds: [EvidenceId.STACKED_BALLAST, EvidenceId.SEA_MANNERS],
  }),
  [EvidenceId.FERRY_PAGE]: recorded(FERRY, RegionId.BEACH, [37, 29], {
    title: 'Folha solta do diário',
    host: inside(Prop.DRIFTWOOD, 'Tronco na areia', 2),
    caption: 'Embaixo do tronco há um vidro com uma folha enrolada.',
    text: 'Letra da Damiana, Ano 36: “Entregaram a ponte. Três anos remei este barco sem um dia de folga, e agora não há o que levar. Lenha não. Já tirei dele o vidro, o breu e os pregos. Falta esperar um dia de mar bem calmo.”',
    context: 'Praia, perto do píer',
    relatedIds: [EvidenceId.ROUND_HOLE, EvidenceId.ROPE_NOTE],
  }),
  [EvidenceId.ROPE_NOTE]: recorded(FERRY, RegionId.POST_OFFICE, [20, 11], {
    title: 'Recado do Ano 36',
    host: inside(Prop.MAIL_SHELF, 'Escaninhos do correio', 2),
    caption: 'Dentro de um livro, uma cópia de recado marca a página errada.',
    text: 'Livro de recados do Honorato, Ano 36: “Da casa do remo para a casa da corda: preciso de corda comprida, um cesto forte e quatro braços. Vamos sair quando o mar deixar. Tragam almoço. Não tragam discurso. Damiana.”',
    context: 'Correio, livro de cópias',
    relatedIds: [EvidenceId.FERRY_PAGE, EvidenceId.COILED_ROPE],
  }),
  [EvidenceId.CORA_FERRY]: heardFrom(FERRY, NpcId.CORA, RegionId.BEACH, {
    title: 'O que se dizia em casa',
    when: DURING,
    text: 'Lá em casa todo mundo dizia: “o mar tomou o barco”. Minha avó ouvia e corrigia baixinho: “tomou conta”. Eu era pequena. Achei que ela estava só completando a frase. Nunca perguntei. Devia ter perguntado.',
    context: 'Cora, sobre a avó',
    relatedIds: [EvidenceId.FERRY_PAGE, EvidenceId.BENTO_STORM],
  }),
  [EvidenceId.BENTO_STORM]: heardFrom(FERRY, NpcId.BENTO, RegionId.VILLAGE, {
    title: 'A onda do vô Firmino',
    when: DURING,
    text: 'Uma ONDA! Do tamanho do farol! Meu avô Firmino contava que o barco subiu, parou lá em cima e pensou na vida. Aí desceu. Se ele estava lá? Olha, ele contava com muito detalhe. Cada ano com mais detalhe.',
    context: 'Bento, sobre o avô',
    relatedIds: [EvidenceId.CORA_FERRY, EvidenceId.ROUND_HOLE],
  }),
  [EvidenceId.SEA_MANNERS]: readInBook(FERRY, LessonId.SEA_CARE, {
    title: 'Abrigo de bicho',
    text: 'O manual diz que o caranguejo-ermitão se abriga em conchas vazias. Outros bichos usam o vão que encontram: os de corpo mole procuram toca, os pequenos procuram fresta e os grandes ficam na sombra.',
    context: 'Livro sobre o mar',
  }),
});
