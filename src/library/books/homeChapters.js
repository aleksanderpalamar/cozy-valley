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
      'Todo móvel responde a um corpo. A altura do banco é a do joelho; a da mesa, a do cotovelo.\n\nAntes de cortar, sente, estique o braço e imagine.',
      { scene: SceneId.FURNITURE, valley: 'Os móveis são feitos em Mochila → Construir, com um martelo por perto.' },
    ),
    page(
      'Comece pelo banquinho. Três pés não balançam nem em chão torto, e o erro sai barato.\n\nDepois dele, a cadeira é só um banquinho com onde encostar.',
      { scene: SceneId.PLANKS, valley: `Banquinho: ${materialsOf(STOOL)}. Cadeira: ${materialsOf(CHAIR)}.` },
    ),
    page(
      'Nem todo móvel leva prego. A rede aprendemos com os povos indígenas, que já dormiam nela muito antes de existir cama por aqui.\n\nFibra trançada também vira esteira, cesto e tapete.',
      { scene: SceneId.FURNITURE, valley: `Rede: ${materialsOf(HAMMOCK)}.` },
    ),
    page(
      'Retalho não é resto. É o pedaço que ainda não encontrou os outros.\n\nBarro vira moringa, sobra de linha vira bordado, e a casa vai ficando com a sua cara.',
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
      'A mesa é o centro da casa mesmo quando fica no canto. É nela que se come, se escreve e se conversa.',
      { scene: SceneId.TWO_CUPS, valley: `Mesa: ${materialsOf(TABLE)}. Em cima dela cabem lamparina, vaso e moringa.` },
    ),
    page(
      'Guardar perto poupa passos. Um baú na cozinha, outro no quarto, e ninguém precisa procurar no escuro.',
      { scene: SceneId.CHEST, valley: `Baú de casa: ${CHEST_FACTS.storageSlots} espaços e até ${CHEST_FACTS.storageWeight / CAPACITY_UNIT} kg. Ele muda de lugar com tudo dentro.` },
    ),
    page(
      'Luz baixa descansa. Uma lamparina na mesa e uma luminária no canto já bastam para a noite ficar gentil.',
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
      'Uma casa cresce encostada nela mesma. O puxado aproveita a parede que já existe e começa pela cozinha, onde todo mundo acaba parando.',
      { scene: SceneId.HOUSE_WINGS, valley: `Puxado: ${priceOf(KITCHEN_HOUSE)}. Quarto novo: ${priceOf(BEDROOM_HOUSE)}.` },
    ),
    page(
      'Antes de ampliar, limpe o terreno do lado. E pergunte se precisa.\n\nCasa pequena também é casa inteira. Quem mora bem em um cômodo não está devendo nada a ninguém.',
      { scene: SceneId.HOUSE_WINGS, valley: 'A casa cresce para a esquerda de quem olha a porta. Nada do que está lá dentro sai do lugar.' },
    ),
  ),
});
