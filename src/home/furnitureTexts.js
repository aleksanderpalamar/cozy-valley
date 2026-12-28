import { FURNITURE, Layer } from '../domain/home/furniture.js';
import { FurnitureKind } from '../domain/home/furnitureKinds.js';

const SEATS = 'Mesas e assentos';
const REST = 'Descanso e guardados';
const WALLS = 'Paredes e luz';
const DETAILS = 'Tapetes, plantas e barro';

const entry = (section, text) => Object.freeze({ section, text });

export const FURNITURE_TEXTS = Object.freeze({
  [FurnitureKind.TABLE]: entry(SEATS, 'Mesa de madeira. Segura vaso, moringa e lamparina.'),
  [FurnitureKind.SIDE_TABLE]: entry(SEATS, 'Mesinha para um canto que pedia companhia.'),
  [FurnitureKind.CHAIR]: entry(SEATS, 'Cadeira de almofada, para sentar e olhar a casa.'),
  [FurnitureKind.STOOL]: entry(SEATS, 'Banquinho baixo, bom perto do fogão.'),
  [FurnitureKind.BENCH]: entry(SEATS, 'Banco comprido, com lugar para mais gente.'),
  [FurnitureKind.ROCKING_CHAIR]: entry(SEATS, 'Cadeira de balanço. Vai e volta sem sair do lugar.'),
  [FurnitureKind.HAMMOCK]: entry(SEATS, 'Rede armada, para a hora em que o dia desacelera.'),
  [FurnitureKind.BED]: entry(REST, 'Cama de madeira com colcha. Serve para dormir.'),
  [FurnitureKind.CHEST]: entry(REST, 'Baú com espaço próprio. Conserva bem os alimentos.'),
  [FurnitureKind.WARDROBE]: entry(REST, 'Guarda-roupa alto, com cheiro de madeira.'),
  [FurnitureKind.BOOKSHELF]: entry(REST, 'Estante para consultar o que você já aprendeu.'),
  [FurnitureKind.WALL_SHELF]: entry(WALLS, 'Prateleira para o que merece ficar à vista.'),
  [FurnitureKind.PAINTING]: entry(WALLS, 'Quadro com a paisagem do vale.'),
  [FurnitureKind.EMBROIDERY]: entry(WALLS, 'Bordado feito ponto por ponto.'),
  [FurnitureKind.FLOOR_LAMP]: entry(WALLS, 'Lampião de pé. Acende quando escurece.'),
  [FurnitureKind.TABLE_LAMP]: entry(WALLS, 'Lamparina de cobre, para cima da mesa.'),
  [FurnitureKind.RUG]: entry(DETAILS, 'Tapete grande, macio para andar de meia.'),
  [FurnitureKind.PATCHWORK_RUG]: entry(DETAILS, 'Tapete de retalhos. Cada pedaço já foi outra coisa.'),
  [FurnitureKind.STRAW_MAT]: entry(DETAILS, 'Esteira de palha trançada.'),
  [FurnitureKind.HOUSE_PLANT]: entry(DETAILS, 'Planta de vaso, contente com pouca luz.'),
  [FurnitureKind.CLAY_FILTER]: entry(DETAILS, 'Filtro de barro. A água pinga devagar, sem pressa.'),
  [FurnitureKind.CLAY_VASE]: entry(DETAILS, 'Vaso de barro com flores do campo, para cima da mesa.'),
  [FurnitureKind.CLAY_JUG]: entry(DETAILS, 'Moringa de barro, para cima da mesa.'),
  [FurnitureKind.BASKET]: entry(DETAILS, 'Cesto trançado à mão.'),
});

const PLACES = Object.freeze({
  [Layer.COVER]: 'no chão, dá para pisar',
  [Layer.FLOOR]: 'no chão',
  [Layer.SURFACE]: 'em cima de uma mesa',
  [Layer.WALL]: 'na parede',
});

export const FURNITURE_SECTIONS = Object.freeze([SEATS, REST, WALLS, DETAILS]);

export const describeFurniturePiece = (kind) => {
  const { width, depth, layer, turns } = FURNITURE[kind];
  const turning = turns.length > 1 ? ' Gira.' : '';
  return `${FURNITURE_TEXTS[kind].text} Ocupa ${width}×${depth} ${PLACES[layer]}.${turning}`;
};
