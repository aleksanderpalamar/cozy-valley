import { EvidenceId, Mechanic, PuzzleFamily, PuzzleId } from '../../inquiry/inquiryIds.js';
import { NpcId } from '../../npcs.js';
import { RegionId } from '../../regionIds.js';
import { ending, inquiry, need, puzzle } from './describeInquiry.js';

const { INWARD_BOOTS, STOPPED_BOOTS, BENT_TWIGS, ROOT_GIFT, SMALL_STEPS, BREU_ELDER, NILO_LANTERN, CURUPIRA_CHAPTER } = EvidenceId;
const TRAIL_LEAD = 'Olhe bem o chão da trilha, logo na entrada da mata.';
const TREE_LEAD = 'As botas vão até a árvore mais velha. Procure ao pé dela.';
const TWIG_LEAD = 'Entre o córrego e a imbuia, repare nos galhos da altura da mão.';

const STEP_PUZZLES = Object.freeze({
  [PuzzleId.WAY_OUT]: puzzle({
    family: PuzzleFamily.OBSERVATION,
    mechanic: Mechanic.PICK,
    prompt: 'Quais dois sinais mostram que as botas também saíram da mata?',
    needs: [need(TRAIL_LEAD, INWARD_BOOTS), need(TREE_LEAD, STOPPED_BOOTS)],
    pieces: {
      soil: 'A terra amontoada na frente da ponta',
      short: 'Os passos curtos que se afastam com a ponta para a árvore',
      size: 'O tamanho das botas',
      count: 'O número de marcas',
      shade: 'A sombra da trilha',
    },
    size: 2,
    solutions: [['soil', 'short']],
    hints: [
      'Ande um pouco para a frente e olhe para que lado o seu pé empurra a terra.',
      'A ponta do pé mostra para onde a pessoa olha. Nem sempre mostra para onde ela vai.',
      'Um sinal está na terra da entrada. O outro começa ao pé da imbuia.',
    ],
    miss: 'Isso combina com entrar e também com sair. Procure o que só acontece num dos casos.',
    solved: 'As botas entraram de frente e saíram de costas. O rastro nunca mentiu: ele só não tinha sido perguntado direito.',
  }),
  [PuzzleId.VISIT_ORDER]: puzzle({
    family: PuzzleFamily.LOGIC,
    mechanic: Mechanic.ORDER,
    prompt: 'Como foi essa visita, do começo ao fim?',
    needs: [need(TREE_LEAD, STOPPED_BOOTS), need('Ao pé da imbuia, entre as raízes, há uma coisa que não caiu da árvore.', ROOT_GIFT), need(TWIG_LEAD, BENT_TWIGS)],
    pieces: {
      twigs: 'Voltou com a mão nos galhinhos dobrados',
      stood: 'Parou de frente para a árvore',
      wide: 'Chegou com passo largo',
      gift: 'Deixou a cuia na raiz',
    },
    size: 4,
    solutions: [['wide', 'gift', 'stood', 'twigs'], ['wide', 'stood', 'gift', 'twigs']],
    hints: [
      'Comece pelo passo de quem ainda enxerga o chão à frente.',
      'O presente e a pausa foram no mesmo lugar. Qual veio antes, as pistas não dizem.',
      'Os galhinhos servem para quem não olha para onde pisa. Isso é no fim.',
    ],
    miss: 'Alguma parte ficou fora de hora. Pense em quando a pessoa ainda andava de frente.',
    solved: 'Chegou, deixou o presente, ficou um tempo e foi embora sem virar as costas.',
  }),
  [PuzzleId.WHAT_STANDS]: puzzle({
    family: PuzzleFamily.INTERPRETATION,
    mechanic: Mechanic.MATCH,
    prompt: 'O que você pode dizer de cada coisa?',
    after: [PuzzleId.WAY_OUT],
    needs: [
      need('Alguém trabalhou numa serra onde se levava presente para a mata. Há um livro que também fala disso.', BREU_ELDER, CURUPIRA_CHAPTER),
      need('Ao pé da imbuia, repare no pano embaixo da cuia.', ROOT_GIFT),
      need('Quem dorme perto da entrada da mata vê quem passa de noite.', NILO_LANTERN),
      need('A lama do remanso também guarda passos.', SMALL_STEPS),
    ],
    slots: { boots: 'As botas', gift: 'O presente na raiz', small: 'As pegadas pequenas' },
    pieces: {
      person: 'É uma pessoa que conheço, e ela tem um motivo',
      custom: 'É um gesto antigo, que alguém continua fazendo',
      open: 'Ainda não sei explicar',
      legend: 'Pode ser a história que contam',
      trick: 'Foi feito para assustar',
    },
    accepts: { boots: ['person'], gift: ['custom'], small: ['open', 'legend'] },
    hints: [
      'O pano da cuia tem pó de carvão. Quem anda com pó de carvão na roupa?',
      'Uma das três coisas tem mais de uma resposta aceitável.',
      'Botas grandes e pés pequenos não precisam ter a mesma explicação.',
    ],
    miss: 'Uma dessas frases diz mais do que as pistas dizem. Volte ao que você viu.',
    solved: 'As botas são do Breu, e o presente repete um gesto aprendido na serra. As pegadas pequenas continuam sem dono. As duas coisas cabem na mesma mata.',
  }),
});

export const STEPS_CASE = inquiry({
  title: 'O rastro que só entra',
  goal: 'Marcas de bota entram na Mata dos Pousos e nenhuma sai. Quem entrou, e por onde foi embora?',
  level: 'Para começar',
  confidantId: NpcId.BREU,
  puzzles: STEP_PUZZLES,
  report: 'Você andou olhando o chão da mata, {nome}. O chão fala muito. Então já sabe que as botas são minhas. O que você vai fazer com isso?',
  epilogue:
    'Breu leva sal e pinhão para a imbuia, como fazia o mais velho da serra, e sai de costas até a árvore sumir de vista. Não é medo nem promessa: é agradecimento. As pegadas pequenas do remanso não são dele. Ninguém achou o dono.',
  traceLabel: 'Cuia na raiz',
  tracePlace: { regionId: RegionId.FOREST, column: 27, row: 14 },
  endings: {
    keep: ending(
      'Não contar a ninguém e desviar do rastro ao passar',
      'Obrigado. Não é segredo. É só uma coisa pequena, e coisa pequena quebra quando passa de mão em mão. Se um dia quiser ir junto, eu ando devagar. Na volta, mais ainda.',
      'A cuia tem pinhões novos. Alguém dobrou o pano com mais capricho desta vez.',
    ),
    join: ending(
      'Perguntar se pode ir com ele da próxima vez',
      'Pode. Não precisa levar nada caro. O mais velho dizia que o presente é a caminhada. O sal é só para a gente não chegar de mãos vazias.',
      'Há duas cuias na raiz, uma ao lado da outra. A sua ainda está sem riscos.',
    ),
    announce: ending(
      'Colocar uma placa na trilha: “Visite a árvore do Breu”',
      'Vi a placa. Está bem escrita. Só que agora vão me olhar andando de costas, e eu vou lembrar que estão olhando. Aí já não é para a árvore.',
      'A cuia está vazia e emborcada. Encostada nela, uma placa pequena, virada para o chão.',
      {
        npcId: NpcId.BREU,
        label: 'Pedir desculpa pela placa da mata',
        reply: 'Você tirou. Eu vi. Não fiquei bravo, fiquei sem jeito. Fui lá ontem. Não tinha ninguém. Quer dizer, tinha a árvore. Contei para ela que você voltou atrás. É o que mais se faz naquela trilha.',
      },
    ),
  },
});
