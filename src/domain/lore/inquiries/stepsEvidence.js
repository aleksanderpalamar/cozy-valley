import { CaseId, EvidenceId, SketchId } from '../../inquiry/inquiryIds.js';
import { LessonId } from '../../library/libraryIds.js';
import { NpcId } from '../../npcs.js';
import { RegionId } from '../../regionIds.js';
import { heardFrom, readInBook, seen } from './describeInquiry.js';

const { STEPS } = CaseId;
const DURING = Object.freeze({ investigating: [STEPS] });

export const STEPS_EVIDENCE = Object.freeze({
  [EvidenceId.INWARD_BOOTS]: seen(STEPS, RegionId.FOREST, [58, 27], {
    isOpening: true,
    title: 'Botas que só entram',
    caption: 'Há marcas de bota na trilha. Todas apontam para dentro da mata.',
    text: 'Dez marcas de bota, e todas apontam para dentro da mata. Nenhuma para fora. A terra está amontoada na frente da ponta, como se o pé tivesse empurrado o chão para lá. O calcanhar mal encostou.',
    context: 'Mata dos Pousos, trilha da entrada',
    sketches: [SketchId.FOOTPRINT],
    relatedIds: [EvidenceId.STOPPED_BOOTS, EvidenceId.BENT_TWIGS],
  }),
  [EvidenceId.STOPPED_BOOTS]: seen(STEPS, RegionId.FOREST, [31, 12], {
    title: 'Botas lado a lado',
    caption: 'Perto da imbuia, duas marcas de bota estão bem juntinhas.',
    text: 'As mesmas botas chegaram aqui com passo largo e pararam lado a lado, de frente para a árvore. Ficaram bastante tempo: as marcas são fundas. Depois delas, os passos ficam curtos, e as pontas continuam viradas para a imbuia.',
    context: 'Mata dos Pousos, ao pé da imbuia',
    sketches: [SketchId.FOOTPRINT],
    relatedIds: [EvidenceId.INWARD_BOOTS, EvidenceId.ROOT_GIFT],
  }),
  [EvidenceId.BENT_TWIGS]: seen(STEPS, RegionId.FOREST, [35, 19], {
    title: 'Galhinhos dobrados',
    caption: 'Um galhinho foi dobrado sem quebrar.',
    text: 'De dez em dez passos há um galhinho dobrado, sempre na altura da mão e sempre do mesmo lado. Nenhum foi quebrado. Quem anda de frente não precisaria deles. Quem não vê o chão atrás de si pode seguir a trilha com os dedos.',
    context: 'Mata dos Pousos, trilha da imbuia',
    relatedIds: [EvidenceId.INWARD_BOOTS],
  }),
  [EvidenceId.ROOT_GIFT]: seen(STEPS, RegionId.FOREST, [27, 10], {
    title: 'Presente na raiz',
    caption: 'Há uma cuia entre as raízes da imbuia.',
    text: 'Uma cuia com pinhões, uma pena caída e um punhado de sal, em cima de um pano dobrado. O pano tem pó de carvão nas dobras. O sal ainda está seco: chegou aqui faz pouco tempo.',
    context: 'Mata dos Pousos, ao pé da imbuia',
    relatedIds: [EvidenceId.STOPPED_BOOTS, EvidenceId.BREU_ELDER, EvidenceId.CURUPIRA_CHAPTER],
  }),
  [EvidenceId.SMALL_STEPS]: seen(STEPS, RegionId.FOREST, [43, 40], {
    title: 'Pegadas pequenas',
    caption: 'Na lama do remanso há pegadas de pé descalço.',
    text: 'Pegadas pequenas, de pé descalço, na lama do remanso. Os dedos apontam para a água. Só que a lama respingada está do outro lado, na direção do mato. Não têm nada a ver com as botas. Em volta, nenhum galho foi dobrado.',
    context: 'Mata dos Pousos, remanso do córrego',
    sketches: [SketchId.FOOTPRINT],
    relatedIds: [EvidenceId.CURUPIRA_CHAPTER],
  }),
  [EvidenceId.BREU_ELDER]: heardFrom(STEPS, NpcId.BREU, RegionId.CAVE, {
    title: 'O mais velho da serra',
    when: DURING,
    text: 'O mais velho da serra levava sal e pinhão para a mata. Agradecia e ia embora. Demorava. Dizia que não se dá as costas para quem emprestou a sombra. Eu achava engraçado. Depois parei de achar.',
    context: 'Conversa na gruta',
    relatedIds: [EvidenceId.ROOT_GIFT, EvidenceId.STOPPED_BOOTS],
  }),
  [EvidenceId.NILO_LANTERN]: heardFrom(STEPS, NpcId.NILO, RegionId.RUINS, {
    title: 'O lampião que passa',
    when: DURING,
    text: 'De vez em quando passa um lampião pela minha tenda, indo para a mata. Volta uma hora depois, bem devagarinho. Já fingi que estava dormindo, por educação. Pela altura da luz, é alguém grande. Pelo cuidado, é alguém bom.',
    context: 'Conversa nas ruínas',
    relatedIds: [EvidenceId.INWARD_BOOTS],
  }),
  [EvidenceId.CURUPIRA_CHAPTER]: readInBook(STEPS, LessonId.CURUPIRA_TALES, {
    title: 'O Curupira e a floresta',
    text: 'O livro conta que em 1560 já se falava em ofertas deixadas nos caminhos do mato. E que o Curupira tem os pés virados para trás: quem segue o rastro anda para o lado errado.',
    context: 'Quem mora no mato, capítulo 2',
    relatedIds: [EvidenceId.ROOT_GIFT, EvidenceId.SMALL_STEPS],
  }),
});
