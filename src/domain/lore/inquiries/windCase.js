import { EvidenceId, Mechanic, PuzzleFamily, PuzzleId } from '../../inquiry/inquiryIds.js';
import { NpcId } from '../../npcs.js';
import { RegionId } from '../../regionIds.js';
import { ending, inquiry, need, puzzle } from './describeInquiry.js';

const { CANTINA_CLOTH, LOST_CARD, POT_LID, TREE_RIBBON, NILO_WIND } = EvidenceId;
const LOOK_BY_THE_ROAD = 'Coisas fora do lugar costumam ficar na beira do caminho. Vale andar devagar entre a vila e a fazenda.';
const CLOTH_LEAD = need(LOOK_BY_THE_ROAD, CANTINA_CLOTH);
const CARD_LEAD = need('Quem trabalha com papel sabe quando um papel some. E papel leve vai longe, até alguma coisa em pé segurar.', LOST_CARD);
const LID_LEAD = need('Falta olhar de perto uma coisa pesada, do outro lado do rio.', POT_LID);
const WIND_LEAD = need('Alguém no vale anota o tempo todos os dias. E o vento também deixa sinais nos galhos, à tarde.', TREE_RIBBON, NILO_WIND);

export const WIND_CASE = inquiry({
  title: 'O que o vento emprestou',
  goal: 'Algumas coisas mudaram de lugar entre a vila e a fazenda. O que aconteceu com cada uma?',
  level: 'Para começar',
  confidantId: NpcId.BENTO,
  puzzles: {
    [PuzzleId.LIGHT_OR_HEAVY]: puzzle({
      family: PuzzleFamily.OBSERVATION,
      mechanic: Mechanic.MATCH,
      prompt: 'O que veio sozinho no vento, e o que precisou de alguém?',
      needs: [CLOTH_LEAD, CARD_LEAD, LID_LEAD],
      slots: { cloth: 'O pano', card: 'O cartão', lid: 'A tampa' },
      pieces: { wind: 'O vento levou', someone: 'Alguém ajudou' },
      accepts: { cloth: ['wind'], card: ['wind'], lid: ['someone'] },
      hints: [
        'Repare em duas coisas: no peso e no jeito em que cada uma parou.',
        'Compare o que estava enganchado ou amassado com o que estava em pé.',
        'Vento empurra e larga. Ele não encosta nada numa pedra com cuidado.',
      ],
      miss: 'Uma das três ainda não combina com o que você viu. Dá para reler e mudar.',
      solved: 'O pano e o cartão vieram no vento. A tampa, alguém carregou.',
    }),
    [PuzzleId.WIND_ROUTE]: puzzle({
      family: PuzzleFamily.ENVIRONMENT,
      mechanic: Mechanic.ORDER,
      prompt: 'Por onde passa o vento da tarde? Ponha os lugares na ordem dele.',
      needs: [WIND_LEAD, CLOTH_LEAD],
      pieces: { farm: 'A fazenda', village: 'A vila', bridge: 'A ponte' },
      size: 3,
      solutions: [['village', 'bridge', 'farm']],
      hints: [
        'Coisa leve aponta para onde o vento vai.',
        'O pano, a fita e o quadro do tempo falam da mesma tarde.',
        'Pense no mapa: o rio fica entre os outros dois lugares.',
      ],
      miss: 'Desse jeito o pano teria voado contra o vento. Tente outra ordem.',
      solved: 'O vento da tarde sai da vila, passa pela ponte e chega à fazenda.',
    }),
    [PuzzleId.CAREFUL_HANDS]: puzzle({
      family: PuzzleFamily.INTERPRETATION,
      mechanic: Mechanic.PICK,
      prompt: 'Quais dois sinais mostram que a tampa teve companhia?',
      needs: [LID_LEAD],
      after: [PuzzleId.LIGHT_OR_HEAVY],
      pieces: {
        blame: 'O Bento acha que foi o Saci',
        propped: 'A tampa estava em pé, encostada',
        embroidered: 'O pano tem uma amora bordada',
        prints: 'Havia pegadas pequenas em volta',
      },
      size: 2,
      solutions: [['propped', 'prints']],
      hints: [
        'Separe o que estava ao lado da tampa do que só foi dito sobre ela.',
        'O que alguém acha pode até ser verdade, mas não é marca no chão.',
        'Releia a pista da tampa: ela fala de um jeito de estar e de um rastro.',
      ],
      miss: 'Um desses sinais não estava ao lado da tampa. Escolha de novo, sem pressa.',
      solved: 'Alguém de pés pequenos tirou a tampa do caminho e a encostou com cuidado.',
    }),
  },
  report: 'Achou a minha tampa?! Desembucha, {nome}! Foi ele, não foi? O do gorro vermelho?',
  epilogue:
    'O vento da tarde sai da vila e leva o que é leve. A tampa era pesada demais para ele: alguém de pés pequenos a tirou do caminho, para ninguém tropeçar. Se havia mais alguém naquele vento, não deixou pegada.',
  traceLabel: 'Caixote ao lado da barraca',
  tracePlace: { regionId: RegionId.VILLAGE, column: 21, row: 22 },
  endings: {
    together: ending(
      'Chamar o Pingo para contar a parte dele',
      'O Pingo tirou do caminho para ninguém tropeçar? E eu gritando “ladrão” para o vento! Vou pôr um caixote aqui do lado: “Achados do Vento”. E ele que é o fiscal. Com crachá!',
      'Um caixote: “Achados do Vento. Fiscal: Pingo”. Dentro há um botão, uma meia e uma pena. Cada um tem um papelzinho com a hora em que pousou.',
    ),
    wonder: ending(
      'Dizer que a tampa teve uma ajuda gentil, sem dizer de quem',
      'Ajuda gentil, é? Você está com cara de segredo bem guardado. Então vou deixar um punhado de amendoim no caixote, para a ajuda. Se for o Saci, ele que divida!',
      'Um caixote virado, com um punhado de amendoim em cima. As cascas estão arrumadas em fila. Passarinho não arruma casca.',
    ),
    board: ending(
      'Escrever no quadro da praça quem pegou a tampa',
      'No quadro? Com o nome dele? Bem, escrito está. Só que a praça inteira leu “pegou”, e ninguém leu o porquê. O Pingo passou aqui agora há pouco. Não quis amendoim.',
      'Um caixote vazio, com “Achados do Vento” escrito a lápis. Ainda falta alguém para tomar conta dele.',
      {
        npcId: NpcId.PINGO,
        label: 'Falar sobre o que você escreveu no quadro',
        reply: 'Você apagou? E escreveu “guardou” em vez de “pegou”? …Tá bom. Eu estava de mal, mas ficar de mal cansa. Quer ver o siri?',
      },
    ),
  },
});
