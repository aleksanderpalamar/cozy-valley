import { NpcId } from '../npcs.js';

export const HouseId = Object.freeze({
  ROPE: 'rope',
  POT: 'pot',
  OAR: 'oar',
  VILLAGE: 'village',
});

export const AncestorId = Object.freeze({
  ZEFERINO: 'zeferino',
  EULALIA: 'eulalia',
  FIRMINO: 'firmino',
  QUITERIA: 'quiteria',
  CELESTINA: 'celestina',
  DAMIANA: 'damiana',
  TOME: 'tome',
  ROSALINA: 'rosalina',
  ANACLETO: 'anacleto',
  BELMIRA: 'belmira',
  HONORATO: 'honorato',
  ISIDORO: 'isidoro',
  LEOPOLDINA: 'leopoldina',
  OTILIA: 'otilia',
  TRAVELER: 'traveler',
});

const NONE = Object.freeze([]);

const person = (houseId, name, craft, { arrivedAged = null, bornYear = null, lastYear, parentIds = NONE, kinOf = NONE, isNameless = false }) =>
  Object.freeze({
    houseId, name, craft, arrivedAged, bornYear, lastYear, isNameless,
    parentIds: Object.freeze(parentIds),
    kinOf: Object.freeze(kinOf),
  });

const { ROPE, POT, OAR, VILLAGE } = HouseId;
const { ZEFERINO, EULALIA, FIRMINO, QUITERIA, CELESTINA, DAMIANA, TOME } = AncestorId;

export const ANCESTORS = Object.freeze({
  [ZEFERINO]: person(ROPE, 'Zeferino', 'feirante', { arrivedAged: 20, lastYear: 73, kinOf: [NpcId.BENTO] }),
  [EULALIA]: person(ROPE, 'Eulália', 'contadora da feira', { arrivedAged: 19, lastYear: 66, kinOf: [NpcId.BENTO] }),
  [FIRMINO]: person(ROPE, 'Firmino', 'feirante e contador de histórias', { bornYear: 10, lastYear: 78, parentIds: [ZEFERINO, EULALIA], kinOf: [NpcId.BENTO] }),
  [QUITERIA]: person(POT, 'Quitéria', 'cozinheira', { arrivedAged: 22, lastYear: 54, kinOf: [NpcId.AMORA] }),
  [CELESTINA]: person(POT, 'Celestina', 'costureira', { bornYear: 8, lastYear: 74, parentIds: [QUITERIA], kinOf: [NpcId.AMORA] }),
  [DAMIANA]: person(OAR, 'Damiana', 'barqueira', { arrivedAged: 16, lastYear: 61, kinOf: [NpcId.CORA] }),
  [TOME]: person(OAR, 'Tomé', 'barqueiro', { bornYear: 14, lastYear: 79, parentIds: [DAMIANA], kinOf: [NpcId.CORA] }),
  [AncestorId.ROSALINA]: person(VILLAGE, 'Rosalina', 'parteira', { arrivedAged: 17, lastYear: 44 }),
  [AncestorId.ANACLETO]: person(VILLAGE, 'Anacleto', 'marceneiro', { arrivedAged: 25, lastYear: 59 }),
  [AncestorId.BELMIRA]: person(VILLAGE, 'Belmira', 'lavadeira', { arrivedAged: 30, lastYear: 49 }),
  [AncestorId.HONORATO]: person(VILLAGE, 'Honorato', 'carteiro', { bornYear: 3, lastYear: 70 }),
  [AncestorId.ISIDORO]: person(VILLAGE, 'Isidoro', 'sanfoneiro', { bornYear: 22, lastYear: 88 }),
  [AncestorId.LEOPOLDINA]: person(VILLAGE, 'Leopoldina', 'professora', { bornYear: 30, lastYear: 93 }),
  [AncestorId.OTILIA]: person(VILLAGE, 'Otília', 'jardineira', { bornYear: 12, lastYear: 96 }),
  [AncestorId.TRAVELER]: person(VILLAGE, 'Viajante', 'plantador de árvores', { arrivedAged: null, bornYear: -30, lastYear: 19, isNameless: true }),
});
