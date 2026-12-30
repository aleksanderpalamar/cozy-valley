import { FURNITURE } from '../../domain/home/furniture.js';
import { FurnitureKind } from '../../domain/home/furnitureKinds.js';
import { RESIDENCES } from '../../domain/home/residences.js';
import { SceneId } from '../art/sceneIds.js';
import { chapterText, page } from '../page.js';
import { listItems } from '../wording.js';

const { STOOL, CHAIR, HAMMOCK, BED, TABLE, CHEST, TABLE_LAMP } = FurnitureKind;
const CAPACITY_UNIT = 1_000;
const CHEST_FACTS = FURNITURE[CHEST];
const [, KITCHEN_HOUSE, BEDROOM_HOUSE] = RESIDENCES;

const materialsOf = (kind) => listItems(FURNITURE[kind].materials);
const priceOf = ({ cost }) => `${listItems(cost.materials)}, mais ${cost.coins} moedas`;

export const HOME_CHAPTERS = Object.freeze({
  carpentry: chapterText(
    'Marcenaria de quintal',
    page(
      'A medida de um móvel depende de quem vai usar. O banco deve ter a altura do joelho; a mesa, a do cotovelo de quem está sentado.\n\nTire as medidas antes de cortar.',
      { scene: SceneId.FURNITURE, valley: 'Os móveis são feitos em Mochila → Construir, com um martelo por perto.' },
    ),
    page(
      'Comece pelo banquinho. Com três pés, ele fica firme mesmo em chão torto. E gasta pouco material, se você errar.\n\nDepois dele, faça a cadeira, que é um banco com encosto.',
      { scene: SceneId.PLANKS, valley: `Banquinho: ${materialsOf(STOOL)}. Cadeira: ${materialsOf(CHAIR)}.` },
    ),
    page(
      'Nem todo móvel leva prego. A rede aprendemos com os povos indígenas, que já dormiam nela muito antes de existir cama por aqui.\n\nFibra trançada também vira esteira, cesto e tapete.',
      { scene: SceneId.FURNITURE, valley: `Rede: ${materialsOf(HAMMOCK)}.` },
    ),
    page(
      'Guarde os retalhos de madeira, barro e linha.\n\nCom barro se faz moringa. Com sobra de linha se faz bordado. Pedaços pequenos de madeira servem para enfeites.',
      { scene: SceneId.MATERIALS, life: 'De verdade, corte e lixa pedem óculos, máscara e uma pessoa adulta por perto.' },
    ),
  ),
  furniture: chapterText(
    'Móveis da casa',
    page(
      'Móvel grande se monta no lugar ou perto dele. Meça a porta, o corredor e o peso que os seus braços aguentam.',
      { scene: SceneId.FURNITURE, valley: `Uma cama nova pesa ${FURNITURE[BED].weight / CAPACITY_UNIT} kg e pede ${materialsOf(BED)}.` },
    ),
    page(
      'A mesa serve para comer, escrever e conversar. Deixe espaço em volta dela para puxar as cadeiras.',
      { scene: SceneId.TWO_CUPS, valley: `Mesa: ${materialsOf(TABLE)}. Em cima dela cabem lamparina, vaso e moringa.` },
    ),
    page(
      'Tenha um baú na cozinha e outro no quarto. Assim cada coisa fica perto do lugar em que é usada.',
      { scene: SceneId.CHEST, valley: `Baú de casa: ${CHEST_FACTS.storageSlots} espaços e até ${CHEST_FACTS.storageWeight / CAPACITY_UNIT} kg. Ele muda de lugar com tudo dentro.` },
    ),
    page(
      'À noite, luz fraca cansa menos os olhos. Uma lamparina na mesa e uma luminária no canto bastam para um cômodo.',
      { scene: SceneId.LANTERN, valley: `Lamparina: ${materialsOf(TABLE_LAMP)}. Ela acende sozinha quando escurece.` },
    ),
  ),
  'planning-spaces': chapterText(
    'Planejar os espaços',
    page(
      'Desenhe a casa vista de cima, em quadradinhos. Primeiro as portas e as passagens. Os móveis vêm depois.',
      { scene: SceneId.FLOOR_PLAN, valley: 'Em Mochila → Construir, “Mover móveis” mostra os quadradinhos do chão. Enquanto você arruma, o tempo espera.' },
    ),
    page(
      'Todo móvel precisa de um pedaço de chão livre na frente: para abrir o baú, acender o fogão, sair da cama.',
      { scene: SceneId.FLOOR_PLAN, valley: 'A prévia avisa quando algo tapa a porta ou deixa um móvel importante sem acesso.' },
    ),
    page(
      'Puxado é um cômodo novo, feito ao lado da casa. Ele aproveita uma parede que já existe e gasta menos material. No vale, o primeiro é a cozinha.',
      { scene: SceneId.HOUSE_WINGS, valley: `Puxado: ${priceOf(KITCHEN_HOUSE)}. Quarto novo: ${priceOf(BEDROOM_HOUSE)}.` },
    ),
    page(
      'Antes de ampliar, limpe o terreno do lado. Depois, junte os materiais e as moedas.\n\nAmpliar é opcional. Dá para jogar o tempo todo com a casa pequena.',
      { scene: SceneId.HOUSE_WINGS, valley: 'A casa cresce para a esquerda de quem olha a porta. Nada do que está lá dentro sai do lugar.' },
    ),
  ),
});
