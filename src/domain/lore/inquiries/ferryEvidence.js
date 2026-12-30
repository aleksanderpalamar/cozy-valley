import { CaseId, EvidenceId } from '../../inquiry/inquiryIds.js';
import { LessonId } from '../../library/libraryIds.js';
import { NpcId } from '../../npcs.js';
import { RegionId } from '../../regionIds.js';
import { heardFrom, readInBook, recorded, seen } from './describeInquiry.js';

const { FERRY } = CaseId;
const DURING = Object.freeze({ investigating: [FERRY] });

export const FERRY_EVIDENCE = Object.freeze({
  [EvidenceId.ROUND_HOLE]: seen(FERRY, RegionId.SEA_WRECK, [25, 14], {
    title: 'Furo redondo',
    caption: 'De lado, o casco mostra um furo muito bem-feito.',
    text: 'O casco tem um furo só, redondo, com a beirada lisa de serra. Nenhuma tábua está partida. Faltam os pregos soltos, o vidro da lanterna e o breu das emendas: alguém tirou tudo antes. Na sombra de dentro, um peixe grande espia.',
    context: 'Jardim das Âncoras, barco afundado',
    relatedIds: [EvidenceId.STACKED_BALLAST, EvidenceId.FERRY_PAGE],
  }),
  [EvidenceId.STACKED_BALLAST]: seen(FERRY, RegionId.SEA_WRECK, [30, 13], {
    title: 'Pedras empilhadas',
    caption: 'Perto do barco há pedras em fileiras.',
    text: 'São pedras de rio, redondas, empilhadas em fileiras como pão em prateleira. Carga que cai do barco se espalha. Esta foi arrumada. Nos vãos, de dois dedos, uma antena aparece e some.',
    context: 'Jardim das Âncoras, a leste do barco',
    relatedIds: [EvidenceId.ROUND_HOLE, EvidenceId.COILED_ROPE],
  }),
  [EvidenceId.COILED_ROPE]: seen(FERRY, RegionId.SEA_WRECK, [27, 17], {
    title: 'Corda enrolada',
    caption: 'Uma corda velha está enrolada como quem vai voltar.',
    text: 'A corda está enrolada com capricho, por cima de lascas das mesmas pedras de rio. Na ponta ainda há um laço de cesto, daqueles que descem peso devagar. Quem a deixou aqui já tinha acabado o serviço.',
    context: 'Jardim das Âncoras, ao sul do barco',
    relatedIds: [EvidenceId.STACKED_BALLAST],
  }),
  [EvidenceId.LYING_JARS]: seen(FERRY, RegionId.SEA_WRECK, [35, 15], {
    title: 'Potes deitados',
    caption: 'Dois potes grandes descansam de boca aberta.',
    text: 'Os potes estão calçados com pedra, com a boca para o lado mais calmo da água. Na entrada de um deles há conchas vazias e areia varrida. Alguém mora ali e faz faxina.',
    context: 'Jardim das Âncoras, potes de barro',
    relatedIds: [EvidenceId.STACKED_BALLAST, EvidenceId.SEA_MANNERS],
  }),
  [EvidenceId.FERRY_PAGE]: recorded(FERRY, RegionId.BEACH, [40, 28], {
    title: 'Folha solta do diário',
    caption: 'Uma folha enrolada num vidro escapou de algum caderno.',
    text: 'Letra da Damiana, Ano 36: “Entregaram a ponte. Três anos remei este barco sem um dia de folga, e agora não há o que levar. Lenha não. Já tirei dele o vidro, o breu e os pregos. Falta esperar um dia de mar bem calmo.”',
    context: 'Praia, perto do píer',
    relatedIds: [EvidenceId.ROUND_HOLE, EvidenceId.ROPE_NOTE],
  }),
  [EvidenceId.ROPE_NOTE]: recorded(FERRY, RegionId.POST_OFFICE, [16, 13], {
    title: 'Recado do Ano 36',
    caption: 'Uma cópia de recado marcou a página errada de um livro.',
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
    title: 'Casa de alguém',
    text: 'O manual lembra que concha vazia, na água, ainda é casa. O mesmo vale para qualquer vão: quem é mole procura toca, quem é pequeno procura fresta, quem é grande procura sombra.',
    context: 'Livro sobre o mar',
  }),
});
