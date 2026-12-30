import { CaseId, EvidenceId, SketchId } from '../../inquiry/inquiryIds.js';
import { LessonId } from '../../library/libraryIds.js';
import { NpcId } from '../../npcs.js';
import { Prop } from '../../props.js';
import { RegionId } from '../../regionIds.js';
import { FactId } from '../factIds.js';
import { heardFrom, inside, readInBook, readOnStone, recorded, seen } from './describeInquiry.js';

const { BANKS } = CaseId;
const DURING = Object.freeze({ investigating: [BANKS] });

export const BANK_EVIDENCE = Object.freeze({
  [EvidenceId.PEBBLE_PATH]: seen(BANKS, RegionId.CEMETERY, [31, 18], {
    isOpening: true,
    title: 'Trilha de pedrinhas',
    caption: 'Pedrinhas brancas ligam duas pedras vizinhas.',
    text: 'Uma fileira de pedrinhas brancas sai da pedra do feirante, outra sai da pedra da barqueira. As duas se encontram bem no meio. Uma fileira é de seixo de rio. A outra é de brita da feira.',
    context: 'Alto da Saudade, lado leste',
    relatedIds: [EvidenceId.MARKET_STONE, EvidenceId.BOAT_STONE],
  }),
  [EvidenceId.MARKET_STONE]: readOnStone(BANKS, FactId.OAR_STONE, {
    title: 'Pedra do Zeferino',
    text: 'Zeferino, feirante, viveu até o Ano 73. Embaixo do nome há um remo, e uma linha miúda: “O remo foi ela que me deu. Quero que fique comigo.” Ele nunca teve barco.',
    context: 'Alto da Saudade, lado leste',
    sketches: [SketchId.OAR],
    relatedIds: [EvidenceId.BOAT_STONE, EvidenceId.MEETING_BENCH],
  }),
  [EvidenceId.BOAT_STONE]: readOnStone(BANKS, FactId.SCALE_STONE, {
    title: 'Pedra da Damiana',
    text: 'Damiana, barqueira, viveu até o Ano 61. Embaixo do nome há uma balança de feira, e uma linha: “Pesou as palavras melhor do que eu. Z.” Ela nunca vendeu nada.',
    context: 'Alto da Saudade, lado leste',
    sketches: [SketchId.SCALE],
    relatedIds: [EvidenceId.MARKET_STONE, EvidenceId.MEETING_BENCH],
  }),
  [EvidenceId.MEETING_BENCH]: readOnStone(BANKS, FactId.SHARED_BENCH, {
    title: 'Banco de dois',
    text: 'Um banco gasto em dois lugares, um em cada ponta. Embaixo do assento: “Z e D, Ano 35. Combinado: sempre deste lado.”',
    context: 'Alto da Saudade, lado leste',
    relatedIds: [EvidenceId.MARKET_STONE, EvidenceId.BOAT_STONE],
  }),
  [EvidenceId.COPIED_MESSAGE]: recorded(BANKS, RegionId.POST_OFFICE, [13, 11], {
    title: 'Cópia de um recado',
    host: inside(Prop.MAIL_SHELF, 'Livros de recados', 2),
    caption: 'Um dos livros de cópias abre sempre na mesma página.',
    text: 'Livro de recados do Honorato, Ano 33: “Da casa do remo, margem da fazenda, para Zeferino, na vila: Passo ao nascer do sol, na outra margem. Damiana.” Ao lado, a lápis: “Entregue. Ele sorriu.”',
    context: 'Posto de cartas, livro de cópias',
    relatedIds: [EvidenceId.CROSSING_LOG, EvidenceId.FLOOD_PAGE],
  }),
  [EvidenceId.CROSSING_LOG]: recorded(BANKS, RegionId.BEACH, [41, 20], {
    title: 'Diário de travessias',
    host: inside(Prop.NET_RACK, 'Atrás das redes', 2),
    caption: 'Atrás das redes há uma caixa de peixe com um diário de barco.',
    text: 'Ano 33: “Saí de casa no escuro e encostei na margem da vila. Névoa de não ver o remo. Esperei com sopa na garrafa até o meio-dia. Ninguém desceu com os sacos. Voltei remando com raiva, que é o jeito mais cansativo.”',
    context: 'Praia, diário da Damiana',
    relatedIds: [EvidenceId.COPIED_MESSAGE, EvidenceId.CORA_VERSION],
  }),
  [EvidenceId.FLOOD_PAGE]: recorded(BANKS, RegionId.LIBRARY, [10, 11], {
    title: 'Página da cheia',
    host: inside(Prop.BOOKSHELF, 'Estante de pesca e mar', 2),
    caption: 'Uma página manchada de água serve de marcador.',
    text: 'Registro do Ano 33: “O rio levou a ponte. A colheita da vila só sai de barco ou pelo vau de cima, a três horas de caminhada.” Mais abaixo: “Firmino, da casa da corda, está na serra buscando sementes. Volta em doze dias.”',
    context: 'Biblioteca, registro da cheia',
    relatedIds: [EvidenceId.BENTO_VERSION, EvidenceId.COPIED_MESSAGE],
  }),
  [EvidenceId.BENTO_VERSION]: heardFrom(BANKS, NpcId.BENTO, RegionId.VILLAGE, {
    title: 'A versão da barraca',
    when: DURING,
    text: 'Meu bisavô andou três horas de noite, pelo vau, com os sacos nas costas! Esperou na margem da fazenda até o meio-dia, e a barqueira não apareceu. Meu avô Firmino viu tudo! Ele chorava quando contava. Todo ano chorava um pouco mais.',
    context: 'Bento, sobre o bisavô',
    relatedIds: [EvidenceId.FLOOD_PAGE, EvidenceId.CORA_VERSION],
  }),
  [EvidenceId.CORA_VERSION]: heardFrom(BANKS, NpcId.CORA, RegionId.BEACH, {
    title: 'A versão do barco',
    when: DURING,
    text: 'Minha avó encostou na vila antes do sol e ficou lá, na névoa. O feirante não desceu. Em casa a gente dizia: “confiou em feirante, remou à toa”. Meu pai ria. Ela não ria. Ela olhava para o remo que faltava na parede.',
    context: 'Cora, sobre a avó',
    relatedIds: [EvidenceId.CROSSING_LOG, EvidenceId.MARKET_STONE],
  }),
  [EvidenceId.VERSIONS_CHAPTER]: readInBook(BANKS, LessonId.MANY_VERSIONS, {
    title: 'Duas pessoas, duas janelas',
    text: 'O livro diz que duas lembranças diferentes podem ser sinceras. Antes de escolher uma, vale perguntar onde cada pessoa estava, o que dava para ver dali e quem contou depois.',
    context: 'Livro “Nomes que ficaram”',
  }),
});
