import { CaseId, EvidenceId, SketchId } from '../../inquiry/inquiryIds.js';
import { LessonId } from '../../library/libraryIds.js';
import { NpcId } from '../../npcs.js';
import { Prop } from '../../props.js';
import { RegionId } from '../../regionIds.js';
import { heardFrom, inside, readInBook, recorded, seen } from './describeInquiry.js';

const { DEPTHS } = CaseId;
const { BEADS, RINGS, FORK } = SketchId;
const DURING = Object.freeze({ investigating: [DEPTHS] });

export const DEPTH_EVIDENCE = Object.freeze({
  [EvidenceId.TOOL_ROW]: seen(DEPTHS, RegionId.CAVE_GALLERIES, [16, 9], {
    isOpening: true,
    title: 'Ferramentas em fila',
    caption: 'Uma fila de ferramentas velhas está encostada na parede.',
    text: 'Treze picaretas encostadas na parede, da maior para a menor. Os cabos foram limpos antes de ficar aqui, e nenhum está quebrado. Há tanto pó em cima que não dá para saber de quando são.',
    context: 'Galerias Rochosas, lado oeste',
    relatedIds: [EvidenceId.PEBBLE_NICHE, EvidenceId.STACKED_WALL],
  }),
  [EvidenceId.TALLY_BEAM]: recorded(DEPTHS, RegionId.CAVE_GALLERIES, [41, 16], {
    title: 'Viga riscada',
    host: inside(Prop.MINE_BEAM, 'Viga da galeria'),
    caption: 'De perto, a madeira mostra contas riscadas.',
    text: 'Riscos de canivete, em três linhas. Uma galeria: dois anéis lá no alto. Duas galerias: dois anéis no meio. Três galerias: dois anéis quase no chão. Depois da terceira linha há só um galho aberto, e mais nada.',
    context: 'Galerias Rochosas, viga do lado leste',
    sketches: [RINGS, FORK],
    relatedIds: [EvidenceId.STONE_BASIN, EvidenceId.CLOSING_SLAB],
  }),
  [EvidenceId.PEBBLE_NICHE]: seen(DEPTHS, RegionId.CAVE_CRYSTALS, [42, 26], {
    lift: 16,
    title: 'Pedrinhas num nicho',
    caption: 'Um nicho na parede guarda pedrinhas arrumadas.',
    text: 'Um nicho baixo, forrado de areia fina. Dentro, doze pedrinhas claras e uma escura. A escura não está separada: está na roda, com as outras.',
    context: 'Salão dos Cristais, depois do lago',
    relatedIds: [EvidenceId.UNDATED_NOTEBOOK, EvidenceId.TOOL_ROW],
  }),
  [EvidenceId.STONE_BASIN]: seen(DEPTHS, RegionId.CAVE_DEPTHS, [12, 20], {
    title: 'Bacia com três riscos',
    caption: 'Uma bacia de pedra recebe a água do lago.',
    text: 'Uma bacia ligada ao lago por um rego. Na borda, três riscos: um ponto no alto, dois no meio, três quase no fundo. A água de hoje cobre os três. No risco mais baixo há uma casca branca e grossa, de água que ficou parada ali por muito tempo.',
    context: 'Cavernas Profundas, margem do lago oeste',
    relatedIds: [EvidenceId.TALLY_BEAM, EvidenceId.CAVE_CHAPTER],
  }),
  [EvidenceId.STACKED_WALL]: seen(DEPTHS, RegionId.CAVE_ANCIENT, [17, 23], {
    title: 'Passagem fechada',
    caption: 'As pedras desta passagem parecem arrumadas.',
    text: 'Estas pedras não caíram do teto. As grandes estão embaixo, as pequenas em cima, com frestas para o ar passar. Foi feito pelo lado de cá. Pela fresta, a lanterna mostra um fio amarelo na rocha.',
    context: 'Galerias Antigas, oficina do oeste',
    relatedIds: [EvidenceId.TOOL_ROW, EvidenceId.BENTO_GOLD],
  }),
  [EvidenceId.CLOSING_SLAB]: seen(DEPTHS, RegionId.CAVE_ANCIENT, [28, 21], {
    title: 'Laje da última galeria',
    caption: 'Uma laje em pé tem três sinais gravados.',
    text: 'Uma laje em pé no meio do caminho, com três sinais fundos. De cima para baixo: três gomos, dois anéis, um galho aberto. Alguém passou a mão no sinal de baixo tantas vezes que ele brilha.',
    context: 'Galerias Antigas, corredor central',
    sketches: [BEADS, RINGS, FORK],
    isStack: true,
    relatedIds: [EvidenceId.TALLY_BEAM, EvidenceId.AMORA_WATER],
  }),
  [EvidenceId.LAST_PAGE]: seen(DEPTHS, RegionId.CAVE_ANCIENT, [50, 12], {
    title: 'Folha com a letra do avô',
    host: inside(Prop.STONE_PILLAR, 'Pé da coluna'),
    caption: 'Uma folha dobrada está presa embaixo de uma pedra.',
    isTakeable: true,
    text: 'A letra é do seu avô: “Desci três vezes para descobrir como eles cavavam. Só na terceira perguntei por que pararam. Sou bom em começar. Estou tentando aprender a outra metade. Deixei tudo no lugar.”',
    context: 'Galerias Antigas, sala do leste',
    relatedIds: [EvidenceId.STACKED_WALL],
  }),
  [EvidenceId.UNDATED_NOTEBOOK]: recorded(DEPTHS, RegionId.LIBRARY, [12, 11], {
    title: 'Caderno sem data',
    host: inside(Prop.BOOKSHELF, 'Estante de construção', 2),
    caption: 'Atrás dos livros há um caderninho escuro, sem etiqueta.',
    text: 'Um caderno copiado de outro mais velho: “Cada pessoa colocou uma pedra na roda. Clara para parar, escura para seguir. Quem colocou a escura ajudou a fechar, e carregou as pedras maiores.” Não diz o ano, nem o assunto da conversa.',
    context: 'Biblioteca, caderno sem etiqueta',
    relatedIds: [EvidenceId.PEBBLE_NICHE, EvidenceId.STACKED_WALL],
  }),
  [EvidenceId.BENTO_GOLD]: heardFrom(DEPTHS, NpcId.BENTO, RegionId.VILLAGE, {
    title: 'Ninguém larga ouro no chão',
    when: DURING,
    text: 'Por que pararam de cavar? Porque acabou o ouro, ora! Ninguém larga ouro no chão. Bom… meu avô dizia que largaram, sim. A família toda ria dele. Agora você me deixou pensando.',
    context: 'Bento, na barraca',
    relatedIds: [EvidenceId.STACKED_WALL],
  }),
  [EvidenceId.NILO_LIGHT]: heardFrom(DEPTHS, NpcId.NILO, RegionId.RUINS, {
    title: 'Uma luz atrás do morro',
    when: DURING,
    text: 'Contam que uma luz cruzou o céu e avisou: chega de cavar. A Mãe do Ouro! Eu anotei a história inteira, com carinho. Só que história assim aparece em muita mina do Brasil. Ela me diz que pararam. Ainda não me diz por quê.',
    context: 'Nilo, no meio das pedras',
    relatedIds: [EvidenceId.UNDATED_NOTEBOOK],
  }),
  [EvidenceId.AMORA_WATER]: heardFrom(DEPTHS, NpcId.AMORA, RegionId.VILLAGE, {
    title: 'O que se dizia no poço',
    when: DURING,
    text: 'Quando eu tinha pressa, minha avó falava: “espera, que a água acha o caminho”. Dizia que vinha do tempo em que o poço virou barro, e olhe que tinha chovido. Depois a água voltou sozinha. Sozinha, ela dizia, e piscava.',
    context: 'Dona Amora, sobre a avó',
    relatedIds: [EvidenceId.STONE_BASIN, EvidenceId.CLOSING_SLAB],
  }),
  [EvidenceId.BREU_SHIFT]: heardFrom(DEPTHS, NpcId.BREU, RegionId.CAVE, {
    title: 'Sem sineta',
    when: DURING,
    text: 'Na mina em que eu trabalhei, uma sineta mandava parar. Lá embaixo eu procurei onde ela ficaria. Não tem gancho, não tem marca. Então ninguém mandou. Eu penso muito nisso.',
    context: 'Breu, na gruta',
    relatedIds: [EvidenceId.UNDATED_NOTEBOOK, EvidenceId.TOOL_ROW],
  }),
  [EvidenceId.CAVE_CHAPTER]: readInBook(DEPTHS, LessonId.CAVE_CARE, {
    title: 'A água que anda por baixo',
    text: 'O livro diz que cavar abaixo do nível da água pode baixar poços e secar nascentes. Se alguém desvia essa água lá embaixo, pode faltar água para quem mora em cima.',
    context: 'Livro “Rochas, cristais e metais”',
  }),
});
