import { CaseId, EvidenceId, SketchId } from '../../inquiry/inquiryIds.js';
import { LessonId } from '../../library/libraryIds.js';
import { NpcId } from '../../npcs.js';
import { Prop } from '../../props.js';
import { RegionId } from '../../regionIds.js';
import { FactId } from '../factIds.js';
import { heardFrom, inside, readInBook, readOnStone, recorded, seen } from './describeInquiry.js';

const { CHAIR } = CaseId;
const DURING = Object.freeze({ investigating: [CHAIR] });

export const CHAIR_EVIDENCE = Object.freeze({
  [EvidenceId.TWIG_CHAIRS]: seen(CHAIR, RegionId.CEMETERY, [12, 14], {
    isOpening: true,
    title: 'Cadeirinhas de graveto',
    caption: 'Alguém enfileirou cadeirinhas de graveto na grama.',
    text: 'Onze cadeirinhas de graveto, amarradas com linha. As mais velhas estão cinzentas, e a última ainda tem casca verde. Não foi uma pessoa só: cada nó é de um jeito. Todas estão viradas para a mesma pedra.',
    context: 'Alto da Saudade, lado oeste',
    sketches: [SketchId.CHAIR],
    relatedIds: [EvidenceId.MIDWIFE_STONE, EvidenceId.CHAIR_STONE],
  }),
  [EvidenceId.MIDWIFE_STONE]: readOnStone(CHAIR, FactId.MIDWIFE, {
    title: 'Pedra da Rosalina',
    text: 'Rosalina, parteira, chegou com 17 anos no Ano 1 e viveu até o Ano 44. A pedra diz: “Andou de porta em porta, de noite, e nunca chegou de mãos vazias.” Há uma cadeira gravada embaixo do nome.',
    context: 'Alto da Saudade, lado oeste',
    sketches: [SketchId.CHAIR],
    relatedIds: [EvidenceId.CHAIR_STONE, EvidenceId.BIRTH_NOTEBOOK],
  }),
  [EvidenceId.CHAIR_STONE]: readOnStone(CHAIR, FactId.STONE_CHAIR, {
    title: 'Cadeira de pedra',
    text: 'Uma cadeira de pedra do tamanho das de verdade. No encosto, sete portas pequenas, cada uma com uma cadeira ao lado. Embaixo do assento: “Ano 41.” Ninguém assinou.',
    context: 'Alto da Saudade, lado oeste',
    sketches: [SketchId.CHAIR],
    relatedIds: [EvidenceId.WOODWORKER_STONE, EvidenceId.FAREWELL_PAGE],
  }),
  [EvidenceId.WOODWORKER_STONE]: readOnStone(CHAIR, FactId.WOODWORKER, {
    title: 'Pedra do Anacleto',
    text: 'Anacleto, marceneiro, viveu até o Ano 59. A pedra diz: “Fez a primeira no Ano 41. Não cobrou.” Não explica a primeira o quê.',
    context: 'Alto da Saudade, lado oeste',
    relatedIds: [EvidenceId.CHAIR_STONE],
  }),
  [EvidenceId.BIRTH_NOTEBOOK]: recorded(CHAIR, RegionId.LIBRARY, [22, 11], {
    title: 'Caderno de nascimentos',
    host: inside(Prop.BOOKSHELF, 'Estante da natureza', 2),
    caption: 'Entre dois livros grossos há um caderno de capa mole.',
    text: 'Letra apressada: “Ano 40, menina na casa da panela. Forte.” Mais adiante: “Ano 41, três na mesma noite, em três pontas da vila. Na última porta minhas pernas pararam. O Anacleto viu. No outro dia havia uma cadeira do lado de fora.”',
    context: 'Biblioteca, caderno da parteira',
    relatedIds: [EvidenceId.MIDWIFE_STONE, EvidenceId.WOODWORKER_STONE],
  }),
  [EvidenceId.FAREWELL_PAGE]: recorded(CHAIR, RegionId.LIBRARY, [10, 16], {
    title: 'Folha de uma despedida',
    host: inside(Prop.BOOKSHELF, 'Estante de histórias e ideias', 2),
    caption: 'Uma folha solta escorrega de dentro de uma pasta.',
    text: 'Anotação do Ano 44: “Hoje a vila se despediu da Rosalina. Na volta, já escurecendo, havia uma cadeira vazia em cada porta. Perguntei quem tinha combinado. Ninguém. Cada casa achou que a ideia era só dela.”',
    context: 'Biblioteca, folha solta',
    relatedIds: [EvidenceId.CHAIR_STONE, EvidenceId.AMORA_CHAIR],
  }),
  [EvidenceId.BENTO_CHAIR]: heardFrom(CHAIR, NpcId.BENTO, RegionId.VILLAGE, {
    title: 'Para freguês cansado',
    when: DURING,
    text: 'Cadeira na porta? É para o freguês! Quem senta, olha. Quem olha, compra. Deve ter sido ideia de comerciante. Da minha família, com certeza. …Não, não tenho prova. Tenho orgulho, serve?',
    context: 'Bento, na barraca',
  }),
  [EvidenceId.TICO_CHAIR]: heardFrom(CHAIR, NpcId.TICO, RegionId.VILLAGE, {
    title: 'Para quem entrega carta',
    when: DURING,
    text: 'É dos carteiros! Pensa comigo: quem mais anda de porta em porta? Eu sento em todas. Quer dizer, em quase todas. A do Bento tem preço embaixo.',
    context: 'Tico, no meio da ronda',
    relatedIds: [EvidenceId.MIDWIFE_STONE],
  }),
  [EvidenceId.AMORA_CHAIR]: heardFrom(CHAIR, NpcId.AMORA, RegionId.VILLAGE, {
    title: 'De quem vem andando',
    when: DURING,
    text: 'Minha mãe colocava a cadeira na porta quando a luz baixava. Eu perguntava de quem era. “De quem vem andando.” E quem vem andando, mãe? Ela só alisava o assento. Hoje eu ponho a minha e aliso também. Nem sei por quê.',
    context: 'Dona Amora, sobre a mãe',
    relatedIds: [EvidenceId.FAREWELL_PAGE, EvidenceId.BIRTH_NOTEBOOK],
  }),
  [EvidenceId.FAREWELL_CHAPTER]: readInBook(CHAIR, LessonId.FAREWELL_CUSTOMS, {
    title: 'Jeitos de lembrar',
    text: 'O livro diz que muitas lembranças viram costume sem ninguém mandar. Um gesto se repete, a explicação se perde no caminho, e o gesto continua.',
    context: 'Livro “Nomes que ficaram”',
  }),
});
