import { StructureKind } from '../domain/structures.js';

const entry = (name, text, icon) => Object.freeze({ name, text, icon });

export const STRUCTURE_CATALOG = Object.freeze({
  [StructureKind.FENCE]: entry('Cerca', 'Desenha um cantinho só seu.', 37),
  [StructureKind.GATE]: entry('Portão', 'Deixa você passar pela cerca.', 38),
  [StructureKind.CHEST]: entry('Baú', 'Mais um lugar para guardar tudo.', 42),
  [StructureKind.SHED]: entry('Galpão', 'Tem baú e bancada lá dentro.', 39),
  [StructureKind.COOP]: entry('Galinheiro', 'Abriga até quatro galinhas.', 40),
  [StructureKind.IRON_LAMP]: entry('Lampião de ferro', 'Acende sozinho quando escurece.', 84),
  [StructureKind.CRYSTAL_BED]: entry('Canteiro de cristais', 'Um pedaço da gruta no jardim.', 85),
  [StructureKind.SUNDIAL]: entry('Relógio de sol', 'Mostra a hora sem ter pressa.', 86),
});
